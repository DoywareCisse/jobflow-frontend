import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, combineLatest, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';

import { parseEmployeeRouteId } from '../../employee-route-id';
import { createEmployeeForm } from '../../employee-form';
import { EmployeeService } from '../../services/employee.service';
import { EmployeeDetailResponse } from '../../models/employee.models';
import { AuthService } from '../../../../core/auth/auth.service';
import { CurrentUser } from '../../../../core/auth/auth.models';
import { ACCESS_POLICY, hasAllowedRole } from '../../../../core/auth/access-policy';

interface EmployeeEditSession {
  user: CurrentUser | null;
  version: number;
  allowed: boolean;
}

type EmployeeEditState =
  | { status: 'loading' }
  | { status: 'invalid' }
  | { status: 'denied' }
  | { status: 'success'; employee: EmployeeDetailResponse }
  | { status: 'error'; message: string };

interface EmployeeEditResult {
  id: number | null;
  session: EmployeeEditSession;
  state: EmployeeEditState;
}

@Component({
  selector: 'app-employee-edit',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './employee-edit.html',
  styleUrl: './employee-edit.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmployeeEdit {
  private readonly route = inject(ActivatedRoute);
  private readonly employeeService = inject(EmployeeService);
  private readonly authService = inject(AuthService);

  readonly employeeForm = createEmployeeForm(inject(NonNullableFormBuilder));

  readonly fields = [
    { name: 'firstName', label: 'Vorname', type: 'text', required: true,
      error: 'Bitte 2 bis 255 Zeichen eingeben.' },
    { name: 'lastName', label: 'Nachname', type: 'text', required: true,
      error: 'Bitte 2 bis 255 Zeichen eingeben.' },
    { name: 'phone', label: 'Telefonnummer', type: 'tel', required: true,
      error: 'Bitte 9 Ziffern eingeben, beginnend mit 7, ohne +221.' },
    { name: 'email', label: 'E-Mail-Adresse (optional)', type: 'email', required: false,
      error: 'Bitte eine gültige E-Mail-Adresse mit maximal 255 Zeichen eingeben.' },
    { name: 'jobTitle', label: 'Berufsbezeichnung (optional)', type: 'text', required: false,
      error: 'Maximal 255 Zeichen erlaubt.' }
  ] as const;

  private readonly routeId$ = this.route.paramMap.pipe(
    map(params => parseEmployeeRouteId(params.get('id'))),
    distinctUntilChanged()
  );

  readonly employeeId = toSignal(this.routeId$, { initialValue: null });

  private readonly session = computed<EmployeeEditSession>(() => ({
    user: this.authService.currentUser(),
    version: this.authService.getSessionVersion(),
    allowed: this.authService.isAuthenticated() && hasAllowedRole(
      this.authService.role(), ACCESS_POLICY.employeeManagement
    )
  }));

  private readonly result = toSignal(
    combineLatest([this.routeId$, toObservable(this.session)]).pipe(
      switchMap(([id, session]) => {
        const wrap = (state: EmployeeEditState): EmployeeEditResult => ({ id, session, state });

        if (!session.allowed || !this.belongsToCurrentSession(session)) {
          return of(wrap({ status: 'denied' }));
        }
        if (id === null) {
          return of(wrap({ status: 'invalid' }));
        }

        return this.employeeService.findDetailsById(id).pipe(
          map(employee => wrap({ status: 'success', employee })),
          catchError((error: unknown) => of(wrap({
            status: 'error', message: this.resolveErrorMessage(error)
          }))),
          startWith(wrap({ status: 'loading' }))
        );
      })
    ),
    { initialValue: null }
  );

  readonly state = computed<EmployeeEditState>(() => {
    if (!this.session().allowed) {
      return { status: 'denied' };
    }
    if (this.employeeId() === null) {
      return { status: 'invalid' };
    }

    const result = this.result();
    if (result?.id === this.employeeId() && this.belongsToCurrentSession(result.session)) {
      return result.state;
    }

    return { status: 'loading' };
  });

  constructor() {
    this.employeeForm.disable({ emitEvent: false });

    effect(() => {
      const state = this.state();
      if (state.status !== 'success') {
        this.employeeForm.reset(undefined, { emitEvent: false });
        this.employeeForm.disable({ emitEvent: false });
        return;
      }

      const employee = state.employee;
      this.employeeForm.reset({
        firstName: employee.firstName,
        lastName: employee.lastName,
        phone: /^\+2217\d{8}$/.test(employee.phone)
          ? employee.phone.slice(4) : employee.phone,
        email: employee.email ?? '',
        jobTitle: employee.jobTitle ?? ''
      }, { emitEvent: false });
      this.employeeForm.enable({ emitEvent: false });
    });
  }

  validateInputs(): void {
    if (this.state().status !== 'success' || this.employeeForm.disabled) {
      return;
    }
    this.employeeForm.markAllAsTouched();
  }

  private belongsToCurrentSession(session: EmployeeEditSession): boolean {
    return session.allowed && this.authService.isAuthenticated() &&
      hasAllowedRole(this.authService.role(), ACCESS_POLICY.employeeManagement) &&
      session.version === this.authService.getSessionVersion() &&
      session.user === this.authService.currentUser();
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 0: return 'Keine Verbindung zum Server.';
        case 401: return 'Deine Sitzung ist abgelaufen.';
        case 403: return 'Keine Berechtigung zum Laden der Mitarbeiterdetails.';
        case 404: return 'Mitarbeiter nicht gefunden.';
        default: return 'Mitarbeiterdetails konnten nicht geladen werden.';
      }
    }
    return 'Ein unerwarteter Fehler ist aufgetreten.';
  }
}
