import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, distinctUntilChanged, EMPTY, startWith, Subject, switchMap, tap } from 'rxjs';
import { AuthService } from '../../../../core/auth/auth.service';
import { ACCESS_POLICY, hasAllowedRole } from '../../../../core/auth/access-policy';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { PageResponse } from '../../../../shared/models/page-response';
import { CustomerResponse } from '../../models/customer.models';
import { CustomerService } from '../../services/customer.service';

type CustomerSession = { user: CurrentUser | null; version: number; role: UserRole | null; allowed: boolean };
type CustomerListState =
  | { status: 'idle' }
  | { status: 'loading'; session: CustomerSession }
  | { status: 'success'; session: CustomerSession; page: PageResponse<CustomerResponse> }
  | { status: 'error'; session: CustomerSession; message: string };

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.html',
  styleUrl: './customer-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerList implements OnInit {
  private readonly service = inject(CustomerService);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly refresh = new Subject<void>();
  private readonly state = signal<CustomerListState>({ status: 'idle' });

  readonly canViewCustomers = computed(() => this.auth.isAuthenticated() &&
    hasAllowedRole(this.auth.role(), ACCESS_POLICY.customers));
  private readonly session = computed<CustomerSession>(() => ({
    user: this.auth.currentUser(), version: this.auth.getSessionVersion(),
    role: this.auth.role(), allowed: this.canViewCustomers()
  }));
  private readonly sessionChanges = toObservable(this.session);
  // Hide previous-session data immediately, before the reactive cancellation runs.
  private readonly visibleState = computed<CustomerListState>(() => {
    const state = this.state();
    return state.status !== 'idle' && this.belongsToSession(state.session) ? state : { status: 'idle' };
  });
  readonly loading = computed(() => this.visibleState().status === 'loading');
  readonly page = computed(() => {
    const state = this.visibleState();
    return state.status === 'success' ? state.page : null;
  });
  readonly customers = computed(() => this.page()?.content ?? []);
  readonly empty = computed(() => this.page() !== null && this.customers().length === 0);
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

  loadCustomers(): void {
    if (this.canViewCustomers() && !this.loading()) this.refresh.next();
  }

  private belongsToSession(session: CustomerSession): boolean {
    return this.canViewCustomers() && this.auth.currentUser() === session.user &&
      this.auth.getSessionVersion() === session.version && this.auth.role() === session.role;
  }

  private resolveErrorMessage(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) return 'Ein unerwarteter Fehler ist aufgetreten.';
    switch (error.status) {
      case 0: return 'Keine Verbindung zum Server.';
      case 401: return 'Deine Sitzung ist abgelaufen.';
      case 403: return 'Keine Berechtigung zum Anzeigen der Kunden.';
      default: return 'Kunden konnten nicht geladen werden.';
    }
  }
}
