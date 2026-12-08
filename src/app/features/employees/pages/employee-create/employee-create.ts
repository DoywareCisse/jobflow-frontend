
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal
} from '@angular/core';

import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';

import {
  HttpErrorResponse
} from '@angular/common/http';

import {
  Router,
  RouterLink
} from '@angular/router';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  EmployeeService
} from '../../services/employee.service';

import {
  EmployeeCreateRequest,
  EmployeeResponse
} from '../../models/employee.models';

import {
  AuthService
} from '../../../../core/auth/auth.service';

import {
  ACCESS_POLICY,
  hasAllowedRole
} from '../../../../core/auth/access-policy';


type SubmissionState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | {
      status: 'success';
      employee: EmployeeResponse;
    }
  | {
      status: 'error';
      message: string;
    };


function trimmedValidator(
  validator: ValidatorFn
): ValidatorFn {

  return (
    control: AbstractControl
  ): ValidationErrors | null => {

    const value = control.value;

    if (typeof value !== 'string') {
      return validator(control);
    }

    return validator({
      value: value.trim()
    } as AbstractControl);
  };
}


@Component({
  selector: 'app-employee-create',

  imports: [
    ReactiveFormsModule,
    RouterLink
  ],

  templateUrl: './employee-create.html',

  styleUrl: './employee-create.scss',

  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmployeeCreate {

  private readonly fb =
    inject(NonNullableFormBuilder);

  private readonly employeeService =
    inject(EmployeeService);

  private readonly authService =
    inject(AuthService);

  private readonly router =
    inject(Router);

  private readonly destroyRef =
    inject(DestroyRef);


  private readonly state =
    signal<SubmissionState>({
      status: 'idle'
    });


  readonly canCreateEmployee = computed(() =>

    this.authService.isAuthenticated() &&

    hasAllowedRole(
      this.authService.role(),
      ACCESS_POLICY.employeeManagement
    )
  );


  readonly submitting = computed(() =>
    this.state().status === 'submitting'
  );


  readonly createdEmployee = computed(() => {

    const state = this.state();

    return state.status === 'success'
      ? state.employee
      : null;
  });


  readonly errorMessage = computed(() => {

    const state = this.state();

    return state.status === 'error'
      ? state.message
      : null;
  });


  readonly employeeForm = this.fb.group({

    firstName: ['', [

      trimmedValidator(Validators.required),

      trimmedValidator(Validators.minLength(2)),

      trimmedValidator(Validators.maxLength(255))
    ]],

    lastName: ['', [

      trimmedValidator(Validators.required),

      trimmedValidator(Validators.minLength(2)),

      trimmedValidator(Validators.maxLength(255))
    ]],

    phone: ['', [

      trimmedValidator(Validators.required),

      trimmedValidator(Validators.pattern(/^7\d{8}$/))
    ]],

    email: ['', [

      trimmedValidator(Validators.email),

      trimmedValidator(Validators.maxLength(255))
    ]],

    jobTitle: ['', [

      trimmedValidator(Validators.maxLength(255))
    ]]
  });


  onSubmit(): void {

    if (
      this.submitting() ||
      this.createdEmployee()
    ) {
      return;
    }


    if (!this.canCreateEmployee()) {

      this.state.set({
        status: 'error',
        message: 'Keine Berechtigung.'
      });

      return;
    }


    this.state.set({
      status: 'idle'
    });


    this.employeeForm.markAllAsTouched();


    if (this.employeeForm.invalid) {
      return;
    }


    const request = this.buildRequest();

    const sessionVersion =
      this.authService.getSessionVersion();


    this.state.set({
      status: 'submitting'
    });

    this.employeeForm.disable();


    const belongsToCurrentSession = (): boolean =>
      this.canCreateEmployee() &&
      this.authService.getSessionVersion() === sessionVersion;


    this.employeeService
      .create(request)
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({

        next: employee => {

          if (!belongsToCurrentSession()) {

            this.employeeForm.reset();

            this.employeeForm.enable();

            this.state.set({
              status: 'idle'
            });

            return;
          }


          this.employeeForm.reset();


          this.state.set({
            status: 'success',
            employee
          });
        },


        error: (error: unknown) => {

          this.employeeForm.enable();

          if (!belongsToCurrentSession()) {

            this.employeeForm.reset();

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


  backToList(): void {

    if (this.submitting()) {
      return;
    }

    void this.router.navigate(
      ['/employees']
    );
  }


  private buildRequest(): EmployeeCreateRequest {

    const value =
      this.employeeForm.getRawValue();

    return {

      firstName: value.firstName.trim(),

      lastName: value.lastName.trim(),

      phone: value.phone.trim(),

      email: value.email.trim() || null,

      jobTitle: value.jobTitle.trim() || null
    };
  }


  private resolveErrorMessage(
    error: unknown
  ): string {

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        case 0:
          return 'Keine Verbindung zum Server. '
            + 'Bitte prüfe vor einem erneuten Versuch, '
            + 'ob der Mitarbeiter bereits angelegt wurde.';

        case 400:
          return 'Ungültige Eingaben. '
            + 'Bitte überprüfe die Formulardaten.';

        case 401:
          return 'Deine Sitzung ist abgelaufen.';

        case 403:
          return 'Keine Berechtigung zum Anlegen '
            + 'von Mitarbeitern.';

        case 409:
          return 'Telefonnummer oder E-Mail-Adresse '
            + 'ist bereits vergeben.';

        default:
          return 'Mitarbeiter konnte nicht sicher '
            + 'angelegt werden. Bitte überprüfe '
            + 'die Mitarbeiterliste vor einem '
            + 'erneuten Versuch.';
      }
    }

    return 'Ein unerwarteter Fehler ist aufgetreten.';
  }
}
