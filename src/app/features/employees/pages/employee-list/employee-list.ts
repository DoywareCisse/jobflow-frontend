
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

import { RouterLink } from '@angular/router';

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
  readonly pageSizes = [5, 10, 20, 50, 100];
  readonly searchText = signal('');
  private readonly reload = new Subject<boolean | void>();

  ngOnInit(): void {
    this.reload.pipe(
      switchMap(delayed => {
        if (!this.canViewEmployees()) {
          this.state.set({ status: 'error', message: 'Keine Berechtigung.' });
          return EMPTY;
        }
        const sessionVersion = this.authService.getSessionVersion();
        const role = this.authService.role();
        const index = this.pageIndex();
        const size = this.pageSize();
        const query = this.searchText().trim();
        const belongsToCurrentSession = () => this.authService.isAuthenticated() &&
          this.authService.getSessionVersion() === sessionVersion &&
          this.authService.role() === role;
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
        return (delayed ? timer(300) : of(0)).pipe(
          switchMap(() => request$),
          tap(page => {
            if (!belongsToCurrentSession()) {
              this.state.set({ status: 'idle' });
              return;
            }
            const lastIndex = Math.max(0, page.totalPages - 1);
            if (index > lastIndex) {
              this.pageIndex.set(lastIndex);
              this.reload.next();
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
    this.loadEmployees();
  }

  loadEmployees(): void {
    if (!this.loading()) this.reload.next();
  }

  changeSearch(value: string): void {
    if (!this.canViewEmployees()) return;
    const previous = this.searchText().trim();
    this.searchText.set(value);
    if (value.trim() === previous) return;
    this.pageIndex.set(0);
    // Emit immediately: switchMap cancels the old timer and HTTP request now.
    this.reload.next(value.trim().length > 0);
  }

  changePage(index: number): void {
    const page = this.page();
    if (!this.canViewEmployees() || this.loading() || !page ||
        !Number.isSafeInteger(index) || index < 0 ||
        index >= page.totalPages || index === this.pageIndex()) return;
    this.pageIndex.set(index);
    this.reload.next();
  }

  changePageSize(value: string): void {
    const size = Number(value);
    if (!this.canViewEmployees() || !this.pageSizes.includes(size) ||
        size === this.pageSize()) return;
    this.pageSize.set(size);
    this.pageIndex.set(0);
    this.reload.next();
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
