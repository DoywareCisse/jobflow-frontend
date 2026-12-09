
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
  Observable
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


  ngOnInit(): void {

    this.loadEmployees();
  }


  loadEmployees(): void {

    if (this.loading()) {
      return;
    }

    if (!this.canViewEmployees()) {

      this.state.set({
        status: 'error',
        message: 'Keine Berechtigung.'
      });

      return;
    }

    const sessionVersion =
      this.authService.getSessionVersion();

    const role = this.authService.role();

    const administrative =
      this.canViewDetails();

    this.state.set({
      status: 'loading'
    });


    const request$: Observable<
      PageResponse<EmployeeListRow>
    > = administrative

      ? this.employeeService.findAllDetails(0, 20)

      : this.employeeService.findAll(0, 20);


    const belongsToCurrentSession = (): boolean =>

      this.authService.isAuthenticated() &&

      this.authService.getSessionVersion() === sessionVersion &&

      this.authService.role() === role;


    request$
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({

        next: page => {

          if (!belongsToCurrentSession()) {

            this.state.set({
              status: 'idle'
            });

            return;
          }

          this.state.set({
            status: 'success',
            page
          });
        },

        error: (error: unknown) => {

          if (!belongsToCurrentSession()) {

            this.state.set({
              status: 'idle'
            });

            return;
          }

          this.state.set({

            status: 'error',

            message: this.resolveErrorMessage(
              error
            )
          });
        }
      });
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
