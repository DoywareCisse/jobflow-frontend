import { I18nService } from '../../../../core/i18n/i18n.service';

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal
} from '@angular/core';

import {
  HttpErrorResponse
} from '@angular/common/http';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  Observable, Subject, EMPTY, catchError, switchMap, tap, timer, of, defer
} from 'rxjs';

import {
  EmployeeService
} from '../../services/employee.service';

import {
  EmployeeResponse,
  EmployeeDetailResponse
} from '../../models/employee.models';

import {
  AuthService
} from '../../../../core/auth/auth.service';

import {
  ACCESS_POLICY,
  hasAllowedRole
} from '../../../../core/auth/access-policy';

import {
  PageResponse
} from '../../../../shared/models/page-response';

import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import {
  EMPLOYEE_PAGE_SIZES, EmployeeListQuery, employeeListQueryParams,
  hasCanonicalEmployeeListQuery, parseEmployeeListQuery, sameEmployeeListQuery
} from './employee-list-query';

type EmployeeListRow =
  EmployeeResponse &
  Partial<
    Pick<
      EmployeeDetailResponse,
      'email' | 'jobTitle' | 'employmentStatus'
    >
  >;


type EmployeeListState =
  | { status: 'idle' }
  | { status: 'loading' }
  | {
      status: 'success';
      page: PageResponse<EmployeeListRow>;
    }
  | {
      status: 'error';
      message: string;
    };


@Component({
  imports: [RouterLink],
  selector: 'app-employee-list',
  styleUrl: './employee-list.scss',
  templateUrl: './employee-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmployeeList implements OnInit {
  readonly i18n=inject(I18nService);

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly employeeService =
    inject(EmployeeService);

  private readonly authService =
    inject(AuthService);

  private readonly destroyRef =
    inject(DestroyRef);


  private readonly state =
    signal<EmployeeListState>({
      status: 'idle'
    });


  readonly canViewEmployees = computed(() =>
    this.authService.isAuthenticated() &&
    hasAllowedRole(
      this.authService.role(),
      ACCESS_POLICY.employees
    )
  );


  readonly canViewDetails = computed(() =>
    this.authService.isAuthenticated() &&
    hasAllowedRole(
      this.authService.role(),
      ACCESS_POLICY.employeeManagement
    )
  );


  readonly canEditEmployee = computed(() =>
    this.authService.isAuthenticated() &&
    hasAllowedRole(
      this.authService.role(),
      ACCESS_POLICY.employeeManagement
    )
  );

  readonly loading = computed(() =>
    this.state().status === 'loading'
  );


  readonly page = computed(() => {

    const state = this.state();

    return state.status === 'success'
      ? state.page
      : null;
  });


  readonly employees = computed(() =>
    this.canViewEmployees()
      ? this.page()?.content ?? []
      : []
  );


  readonly totalElements = computed(() =>
    this.canViewEmployees()
      ? this.page()?.totalElements ?? 0
      : 0
  );


  readonly errorMessage = computed(() => {

    const state = this.state();

    return state.status === 'error'
      ? state.message
      : null;
  });


  readonly empty = computed(() =>
    this.page() !== null &&
    this.employees().length === 0
  );

  readonly canCreateEmployee = computed(() =>
  this.authService.isAuthenticated() &&
  hasAllowedRole(
    this.authService.role(),
    ACCESS_POLICY.employeeManagement
  )
);


  readonly pageSize = signal(20);
  readonly pageIndex = signal(0);
  readonly pageSizes = EMPLOYEE_PAGE_SIZES;
  readonly searchText = signal('');
  private readonly reload = new Subject<'search' | 'cancel' | void>();
  private currentQuery: EmployeeListQuery | null = null;
  private pendingSearch = false;
  private navigationVersion = 0;

  ngOnInit(): void {
    this.reload.pipe(
      switchMap(action => {
        if (action === 'cancel') {
          this.state.set({ status: 'loading' });
          return EMPTY;
        }
        if (!this.canViewEmployees()) {
          this.state.set({ status: 'error', message: 'Keine Berechtigung.' });
          return EMPTY;
        }
        const sessionVersion = this.authService.getSessionVersion();
        const role = this.authService.role();
        const index = this.pageIndex();
        const size = this.pageSize();
        const query = this.currentQuery?.query ?? '';
        const belongsToCurrentSession = () => this.authService.isAuthenticated() &&
          this.authService.getSessionVersion() === sessionVersion &&
          this.authService.role() === role;
        if (action === 'search') {
          const draft = this.searchText().trim();
          this.state.set({ status: 'loading' });
          return (draft ? timer(300) : of(0)).pipe(tap(() => {
            if (!belongsToCurrentSession()) {
              this.pendingSearch = false;
              this.state.set({ status: 'idle' });
              return;
            }
            this.navigateQuery({ query: draft, page: 0, size: this.pageSize() });
          }), switchMap(() => EMPTY));
        }
        this.state.set({ status: 'loading' });
        const request$: Observable<PageResponse<EmployeeListRow>> = defer(() => {
          // Capture ownership before the debounce; do not send a request for an old session.
          if (!belongsToCurrentSession()) {
            this.state.set({ status: 'idle' });
            return EMPTY;
          }
          return this.canViewDetails()
            ? (query ? this.employeeService.findAllDetails(index, size, query)
                     : this.employeeService.findAllDetails(index, size))
            : (query ? this.employeeService.findAll(index, size, query)
                     : this.employeeService.findAll(index, size));
        });
        return request$.pipe(
          tap(page => {
            if (!belongsToCurrentSession()) {
              this.state.set({ status: 'idle' });
              return;
            }
            const lastIndex = Math.max(0, page.totalPages - 1);
            if (index > lastIndex) {
              this.navigateQuery({ query, page: lastIndex, size }, true);
              return;
            }
            this.state.set({ status: 'success', page });
          }),
          catchError((error: unknown) => {
            this.state.set(belongsToCurrentSession()
              ? { status: 'error', message: this.resolveErrorMessage(error) }
              : { status: 'idle' });
            return EMPTY;
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe();
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      ++this.navigationVersion;
      const query = parseEmployeeListQuery(params);
      const changed = !sameEmployeeListQuery(this.currentQuery, query);
      const restoreDraft = this.pendingSearch;
      this.currentQuery = query;
      this.pageIndex.set(query.page);
      this.pageSize.set(query.size);
      this.searchText.set(query.query);
      this.pendingSearch = false;
      if (changed || restoreDraft) this.reload.next();
      if (!hasCanonicalEmployeeListQuery(params, query) && sameEmployeeListQuery(this.currentQuery, query)) {
        this.navigateQuery(query, true, true);
      }
    });
  }

  loadEmployees(): void {
    if (!this.loading()) this.reload.next();
  }

  changeSearch(value: string): void {
    if (!this.canViewEmployees()) return;
    const previous = this.searchText().trim();
    this.searchText.set(value);
    if (value.trim() === previous) return;
    this.pendingSearch = true;
    // Cancel immediately; only the URL-applied query starts an HTTP request.
    this.reload.next('search');
  }

  changePage(index: number): void {
    const page = this.page();
    if (!this.canViewEmployees() || this.loading() || !page ||
        !Number.isSafeInteger(index) || index < 0 ||
        index >= page.totalPages || index === this.pageIndex()) return;
    this.navigateQuery({ query: this.currentQuery?.query ?? '', page: index, size: this.pageSize() });
  }

  changePageSize(value: string): void {
    const size = Number(value);
    if (!this.canViewEmployees() || !this.pageSizes.some(allowed => allowed === size) ||
        size === this.pageSize()) return;
    this.navigateQuery({ query: this.searchText().trim(), page: 0, size });
  }


  private navigateQuery(query: EmployeeListQuery, replaceUrl = false, canonicalize = false): void {
    if (!this.canViewEmployees()) return;
    if (!canonicalize && sameEmployeeListQuery(this.currentQuery, query)) {
      this.pendingSearch = false;
      this.searchText.set(query.query);
      this.reload.next();
      return;
    }
    if (!canonicalize) this.reload.next('cancel');
    const version = ++this.navigationVersion;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: employeeListQueryParams(query),
      queryParamsHandling: 'merge',
      preserveFragment: true,
      replaceUrl
    }).then(success => {
      if (!success && version === this.navigationVersion) this.navigationFailed();
    }).catch(() => {
      if (version === this.navigationVersion) this.navigationFailed();
    });
  }

  private navigationFailed(): void {
    if (this.destroyRef.destroyed || !this.loading()) return;
    this.pendingSearch = false;
    this.searchText.set(this.currentQuery?.query ?? '');
    this.state.set({ status: 'error', message: 'Die Navigation konnte nicht abgeschlossen werden. Bitte erneut laden.' });
  }

  private resolveErrorMessage(
    error: unknown
  ): string {

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        case 0:
          return 'Keine Verbindung zum Server.';

        case 401:
          return 'Deine Sitzung ist abgelaufen.';

        case 403:
          return 'Keine Berechtigung zum Anzeigen der Mitarbeiter.';

        default:
          return 'Mitarbeiter konnten nicht geladen werden.';
      }
    }

    return 'Ein unerwarteter Fehler ist aufgetreten.';
  }
}
