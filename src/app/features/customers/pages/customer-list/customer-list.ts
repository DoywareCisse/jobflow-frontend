import { I18nService } from '../../../../core/i18n/i18n.service';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, combineLatest, distinctUntilChanged, EMPTY, startWith, Subject, switchMap, tap } from 'rxjs';
import { AuthService } from '../../../../core/auth/auth.service';
import { ACCESS_POLICY, hasAllowedRole } from '../../../../core/auth/access-policy';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { PageResponse } from '../../../../shared/models/page-response';
import { CustomerResponse } from '../../models/customer.models';
import { RouterLink } from '@angular/router';
import { FormControl,ReactiveFormsModule } from '@angular/forms';
import { CustomerService } from '../../services/customer.service';

type CustomerSession = { user: CurrentUser | null; version: number; role: UserRole | null; allowed: boolean; index:number; term:string };
type CustomerListState =
  | { status: 'idle' }
  | { status: 'loading'; session: CustomerSession }
  | { status: 'success'; session: CustomerSession; page: PageResponse<CustomerResponse> }
  | { status: 'error'; session: CustomerSession; message: string };

@Component({
  selector: 'app-customer-list',
  imports:[RouterLink,ReactiveFormsModule],
  templateUrl: './customer-list.html',
  styleUrl: './customer-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerList implements OnInit {
  readonly i18n=inject(I18nService);
  private readonly service = inject(CustomerService);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly refresh = new Subject<void>();
  private readonly state = signal<CustomerListState>({ status: 'idle' });

  readonly index=signal(0);readonly term=signal('');readonly query=new FormControl('',{nonNullable:true});
  search():void {if(this.canViewCustomers()){this.index.set(0);this.term.set(this.query.value.trim().slice(0,100));this.refresh.next();}}
  changePage(page:number):void {const current=this.page();if(this.canViewCustomers()&&!this.loading()&&current&&page>=0&&page<current.totalPages){this.index.set(page);this.refresh.next();}}

  readonly canManageCustomers=computed(()=>this.auth.isAuthenticated()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.customerManagement));
  readonly canViewCustomers = computed(() => this.auth.isAuthenticated() &&
    hasAllowedRole(this.auth.role(), ACCESS_POLICY.customers));
  private readonly session = computed<CustomerSession>(() => ({
    user: this.auth.currentUser(), version: this.auth.getSessionVersion(),
    role: this.auth.role(), allowed: this.canViewCustomers(), index:this.index(),term:this.term()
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
    this.query.valueChanges.pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef)).subscribe(()=>this.search());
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
        return (session.term?this.service.search(session.term,session.index,20):this.service.findAll(session.index,20)).pipe(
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
      this.auth.getSessionVersion() === session.version && this.auth.role() === session.role&&this.index()===session.index&&this.term()===session.term;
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
