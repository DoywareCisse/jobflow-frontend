import { I18nService } from '../../../../core/i18n/i18n.service';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, of, timer, distinctUntilChanged, EMPTY, startWith, Subject, Subscription, switchMap, tap } from 'rxjs';
import { AuthService } from '../../../../core/auth/auth.service';
import { ACCESS_POLICY, hasAllowedRole } from '../../../../core/auth/access-policy';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { PageResponse } from '../../../../shared/models/page-response';
import { AccountResponse, AccountStatus } from '../../models/account.models';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ACCOUNT_PAGE_SIZES, AccountListQuery, accountListQueryParams, hasCanonicalAccountListQuery, parseAccountListQuery, sameAccountListQuery } from './account-list-query';
import { AccountService } from '../../services/account.service';

type AccountSession = { user: CurrentUser | null; version: number; role: UserRole | null; allowed: boolean };
type AccountListState =
  | { status: 'idle' }
  | { status: 'loading'; session: AccountSession }
  | { status: 'success'; session: AccountSession; page: PageResponse<AccountResponse> }
  | { status: 'error'; session: AccountSession; message: string };

type StatusChange = {
  account: AccountResponse; session: AccountSession; query: AccountListQuery;
  target: AccountStatus; phase: 'confirm' | 'saving' | 'error'; message?: string;
};

@Component({
  selector: 'app-account-list',
  imports: [RouterLink],
  templateUrl: './account-list.html',
  styleUrl: './account-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccountList implements OnInit {
  readonly i18n=inject(I18nService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(AccountService);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly refresh = new Subject<'search' | 'cancel' | void>();
  private readonly state = signal<AccountListState>({ status: 'idle' });

  readonly canViewAccounts = computed(() => this.auth.isAuthenticated() &&
    hasAllowedRole(this.auth.role(), ACCESS_POLICY.accounts));
  private readonly session = computed<AccountSession>(() => ({
    user: this.auth.currentUser(), version: this.auth.getSessionVersion(),
    role: this.auth.role(), allowed: this.canViewAccounts()
  }));
  private readonly sessionChanges = toObservable(this.session);
  // Hide previous-session data immediately, before the reactive cancellation runs.
  private readonly visibleState = computed<AccountListState>(() => {
    const state = this.state();
    return state.status !== 'idle' && this.belongsToSession(state.session) ? state : { status: 'idle' };
  });
  readonly loading = computed(() => this.visibleState().status === 'loading');
  readonly page = computed(() => {
    const state = this.visibleState();
    return state.status === 'success' ? state.page : null;
  });
  readonly accounts = computed(() => this.page()?.content ?? []);
  readonly empty = computed(() => this.page() !== null && this.accounts().length === 0);
  readonly errorMessage = computed(() => {
    const state = this.visibleState();
    return state.status === 'error' ? state.message : null;
  });

  readonly pageSizes = ACCOUNT_PAGE_SIZES;
  readonly pageIndex = signal(0);
  readonly pageSize = signal(20);
  readonly searchText = signal('');
  private currentQuery: AccountListQuery | null = null;
  private pendingSearch = false;
  private navigationVersion = 0;

  private readonly action = signal<StatusChange | null>(null);
  private statusWrite?: Subscription;
  readonly statusChange = computed(() => {
    const action = this.action();
    return action && this.belongsToSession(action.session) && sameAccountListQuery(this.currentQuery, action.query) ? action : null;
  });
  readonly statusSaving = computed(() => this.statusChange()?.phase === 'saving');
  readonly statusNotice = signal<string | null>(null);
  statusLabel(status:AccountStatus):string{return {ACTIVE:'Aktiv',PENDING:'Ausstehend',BLOCKED:'Gesperrt',DISABLED:'Deaktiviert'}[status];}
  roleLabel(role:string):string{return this.i18n.role(role);}
  readonly statuses: readonly AccountStatus[] = ['ACTIVE', 'PENDING', 'BLOCKED', 'DISABLED'];

  requestStatus(id: number): void {
    const account = this.accounts().find(row => row.id === id);
    if (!account || !Number.isSafeInteger(account.id) || account.id <= 0 || (this.auth.currentUser()?.accountId ?? 0) <= 0 || !this.canViewAccounts() || this.loading() || this.statusSaving() || this.pendingSearch ||
        this.searchText().trim() !== this.currentQuery?.query || !Number.isSafeInteger(this.auth.currentUser()?.accountId)) return;
    this.statusNotice.set(null);
    this.action.set({ account, session: this.session(), query: this.currentQuery!, target: account.accountStatus, phase: 'confirm' });
  }

  selectStatus(value: string): void {
    const action = this.statusChange();
    if (!action || action.phase === 'saving' || !this.statuses.some(status => status === value)) return;
    this.action.set({ ...action, target: value as AccountStatus, phase: 'confirm', message: undefined });
  }

  activationBlocked(account: AccountResponse): boolean {
    return account.employeeArchived || account.employmentStatus === 'INACTIVE';
  }

  ownAccount(id: number): boolean { return this.auth.currentUser()?.accountId === id; }

  cancelStatus(): void {
    if (!this.statusSaving()) this.action.set(null);
  }

  confirmStatus(): void {
    const action = this.statusChange();
    if (!action || action.phase !== 'confirm' || this.loading() || this.pendingSearch ||
        !this.accounts().some(row => row === action.account) || action.target === action.account.accountStatus ||
        !this.statuses.includes(action.target) || (action.target === 'ACTIVE' && this.activationBlocked(action.account))) return;
    this.action.set({ ...action, phase: 'saving' });
    this.statusWrite = this.service.updateStatus(action.account.id, action.target)
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => {
          if (!this.belongsToSession(action.session) || !sameAccountListQuery(this.currentQuery, action.query)) return;
          this.action.set(null);
          if (this.ownAccount(action.account.id)) { this.auth.logout(); return; }
          this.statusNotice.set('Statusänderung gespeichert. Die Kontendaten werden erneut geladen.');
          this.refresh.next();
        },
        error: (error: unknown) => {
          if (!this.belongsToSession(action.session) || !sameAccountListQuery(this.currentQuery, action.query)) return;
          const status = error instanceof HttpErrorResponse ? error.status : null;
          this.action.set({ ...action, phase: 'error', message:
            status === 409 ? 'Mindestens ein zugangsfähiger Administrator muss erhalten bleiben. Die Änderung wurde abgelehnt.' :
            status === 400 ? 'Die Statusänderung wurde abgelehnt. Ein inaktiver oder archivierter Mitarbeiter kann nicht aktiviert werden.' :
            status === 403 ? 'Keine Berechtigung zur Statusänderung.' :
            status === 404 ? 'Konto nicht mehr verfügbar. Bitte die Kontenliste aktualisieren.' :
            'Statusänderung nicht sicher bestätigt. Bitte die Kontenliste aktualisieren, bevor du erneut änderst.' });
        }
      });
  }

  private clearStatusContext(): void {
    this.statusWrite?.unsubscribe(); this.action.set(null); this.statusNotice.set(null);
  }

  ngOnInit(): void {
    this.destroyRef.onDestroy(() => this.clearStatusContext());
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      ++this.navigationVersion;
      const query = parseAccountListQuery(params);
      const changed = !sameAccountListQuery(this.currentQuery, query);
      const restoreDraft = this.pendingSearch;
      if (changed) this.clearStatusContext();
      this.currentQuery = query;
      this.pageIndex.set(query.page); this.pageSize.set(query.size); this.searchText.set(query.query);
      this.pendingSearch = false;
      if (changed || restoreDraft) this.refresh.next();
      if (!hasCanonicalAccountListQuery(params, query) && sameAccountListQuery(this.currentQuery, query)) {
        this.navigateQuery(query, true, true);
      }
    });
    this.sessionChanges.pipe(
      startWith(this.session()), distinctUntilChanged(),
      switchMap(session => {
        this.clearStatusContext();
        this.pendingSearch = false;
        this.searchText.set(this.currentQuery?.query ?? '');
        if (!session.allowed || !this.belongsToSession(session)) {
          this.state.set({ status: 'idle' }); return EMPTY;
        }
        return this.refresh.pipe(startWith(undefined), switchMap(action => {
          if (!this.belongsToSession(session)) return EMPTY;
          this.state.set({ status: 'loading', session });
          if (action === 'cancel') return EMPTY;
          if (action === 'search') {
            const draft = this.searchText().trim();
            return (draft ? timer(300) : of(0)).pipe(tap(() => {
              if (this.belongsToSession(session)) this.navigateQuery({ query: draft, page: 0, size: this.pageSize() });
            }), switchMap(() => EMPTY));
          }
          const query = this.currentQuery!;
          const request = query.query ? this.service.findAll(query.page, query.size, query.query)
                                      : this.service.findAll(query.page, query.size);
          return request.pipe(
            tap(page => {
              if (!this.belongsToSession(session)) return;
              const lastIndex = Math.max(0, page.totalPages - 1);
              if (query.page > lastIndex) {
                this.navigateQuery({ ...query, page: lastIndex }, true); return;
              }
              this.state.set({ status: 'success', session, page });
            }),
            catchError((error: unknown) => {
              if (this.belongsToSession(session)) this.state.set({ status: 'error', session, message: this.resolveErrorMessage(error) });
              return EMPTY;
            })
          );
        }));
      }), takeUntilDestroyed(this.destroyRef)
    ).subscribe();
  }

  loadAccounts(): void {
    if (this.canViewAccounts() && !this.loading() && !this.statusSaving()) {
      this.action.set(null); this.refresh.next();
    }
  }

  changeSearch(value: string): void {
    if (!this.canViewAccounts() || this.statusSaving()) return;
    this.cancelStatus();
    const previous = this.searchText().trim();
    this.searchText.set(value);
    if (value.trim() === previous) return;
    this.pendingSearch = true;
    // Cancel immediately; only the URL-applied query starts an HTTP request.
    this.refresh.next('search');
  }

  changePage(index: number): void {
    const page = this.page();
    if (!this.canViewAccounts() || this.statusSaving() || this.loading() || !page ||
        !Number.isSafeInteger(index) || index < 0 ||
        index >= page.totalPages || index === this.pageIndex()) return;
    this.navigateQuery({ query: this.currentQuery?.query ?? '', page: index, size: this.pageSize() });
  }

  changePageSize(value: string): void {
    const size = Number(value);
    if (!this.canViewAccounts() || this.statusSaving() || !this.pageSizes.some(allowed => allowed === size) ||
        size === this.pageSize()) return;
    this.navigateQuery({ query: this.searchText().trim(), page: 0, size });
  }


  private navigateQuery(query: AccountListQuery, replaceUrl = false, canonicalize = false): void {
    if (!this.canViewAccounts()) return;
    if (!canonicalize && sameAccountListQuery(this.currentQuery, query)) {
      this.pendingSearch = false;
      this.searchText.set(query.query);
      this.refresh.next();
      return;
    }
    if (!canonicalize) this.refresh.next('cancel');
    const version = ++this.navigationVersion;
    const session = this.session();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: accountListQueryParams(query),
      queryParamsHandling: 'merge',
      preserveFragment: true,
      replaceUrl
    }).then(success => {
      if (!success && version === this.navigationVersion && this.belongsToSession(session)) this.navigationFailed();
    }).catch(() => {
      if (version === this.navigationVersion && this.belongsToSession(session)) this.navigationFailed();
    });
  }

  private navigationFailed(): void {
    if (this.destroyRef.destroyed || !this.loading()) return;
    this.pendingSearch = false;
    this.searchText.set(this.currentQuery?.query ?? '');
    this.state.set({ status: 'error', session: this.session(), message: 'Die Navigation konnte nicht abgeschlossen werden. Bitte erneut laden.' });
  }

  private belongsToSession(session: AccountSession): boolean {
    return this.canViewAccounts() && this.auth.currentUser() === session.user &&
      this.auth.getSessionVersion() === session.version && this.auth.role() === session.role;
  }

  private resolveErrorMessage(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) return 'Ein unerwarteter Fehler ist aufgetreten.';
    switch (error.status) {
      case 0: return 'Keine Verbindung zum Server.';
      case 401: return 'Deine Sitzung ist abgelaufen.';
      case 403: return 'Keine Berechtigung zum Anzeigen der Konten.';
      default: return 'Konten konnten nicht geladen werden.';
    }
  }
}
