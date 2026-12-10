import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, distinctUntilChanged, EMPTY, startWith, Subject, switchMap, tap } from 'rxjs';
import { AuthService } from '../../../../core/auth/auth.service';
import { ACCESS_POLICY, hasAllowedRole } from '../../../../core/auth/access-policy';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { PageResponse } from '../../../../shared/models/page-response';
import { AccountResponse } from '../../models/account.models';
import { AccountService } from '../../services/account.service';

type AccountSession = { user: CurrentUser | null; version: number; role: UserRole | null; allowed: boolean };
type AccountListState =
  | { status: 'idle' }
  | { status: 'loading'; session: AccountSession }
  | { status: 'success'; session: AccountSession; page: PageResponse<AccountResponse> }
  | { status: 'error'; session: AccountSession; message: string };

@Component({
  selector: 'app-account-list',
  templateUrl: './account-list.html',
  styleUrl: './account-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccountList implements OnInit {
  private readonly service = inject(AccountService);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly refresh = new Subject<void>();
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

  ngOnInit(): void {
    combineLatest([
      this.sessionChanges.pipe(startWith(this.session()), distinctUntilChanged()),
      this.refresh.pipe(startWith(undefined))
    ]).pipe(
      switchMap(([session]) => {
        if (!session.allowed || !this.belongsToSession(session)) {
          this.state.set({ status: 'idle' });
          return EMPTY;
        }
        this.state.set({ status: 'loading', session });
        return this.service.findAll(0, 20).pipe(
          tap(page => {
            if (this.belongsToSession(session)) this.state.set({ status: 'success', session, page });
          }),
          catchError((error: unknown) => {
            if (this.belongsToSession(session)) {
              this.state.set({ status: 'error', session, message: this.resolveErrorMessage(error) });
            }
            return EMPTY;
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe();
  }

  loadAccounts(): void {
    if (this.canViewAccounts() && !this.loading()) this.refresh.next();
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
