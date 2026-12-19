import { I18nService } from '../../../../core/i18n/i18n.service';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, combineLatest, distinctUntilChanged, map, of, startWith, Subject, Subscription, switchMap } from 'rxjs';

import { parseEmployeeRouteId } from '../../employee-route-id';
import { createEmployeeForm } from '../../employee-form';
import { EmployeeService } from '../../services/employee.service';
import { EmployeeDetailResponse, EmployeeResponse, EmployeeUpdateRequest, EmploymentStatus } from '../../models/employee.models';
import { AuthService } from '../../../../core/auth/auth.service';
import { CurrentUser } from '../../../../core/auth/auth.models';
import { ACCESS_POLICY, hasAllowedRole } from '../../../../core/auth/access-policy';

interface EmployeeEditSession {
  user: CurrentUser | null;
  version: number;
  allowed: boolean;
}

type EmployeeEditState =
  | { status: 'loading'; afterStatusChange?: boolean }
  | { status: 'invalid' }
  | { status: 'denied' }
  | { status: 'success'; employee: EmployeeDetailResponse }
  | { status: 'error'; message: string };

interface EmployeeEditResult {
  id: number | null;
  session: EmployeeEditSession;
  state: EmployeeEditState;
}

type SubmissionState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; employee: EmployeeResponse }
  | { status: 'error'; message: string };

type StatusChangeState =
  | { status: 'idle' }
  | { status: 'confirming'; target: EmploymentStatus }
  | { status: 'submitting'; target: EmploymentStatus }
  | { status: 'error'; message: string };

type ArchiveState =
  | { status: 'idle' }
  | { status: 'confirming' }
  | { status: 'submitting' }
  | { status: 'success' }
  | { status: 'error'; message: string };

@Component({
  selector: 'app-employee-edit',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './employee-edit.html',
  styleUrl: './employee-edit.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmployeeEdit {
  readonly i18n=inject(I18nService);
  private readonly route = inject(ActivatedRoute);
  private readonly employeeService = inject(EmployeeService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private saveSubscription?: Subscription;
  private statusSubscription?: Subscription;
  private archiveSubscription?: Subscription;
  private readonly archiveResult = signal<{
    context: EmployeeEditResult; state: ArchiveState;
  } | null>(null);
  private readonly reloadDetails$ = new Subject<boolean>();
  private readonly statusChangeResult = signal<{
    context: EmployeeEditResult; state: StatusChangeState;
  } | null>(null);
  private readonly submissionResult = signal<{
    context: EmployeeEditResult; state: SubmissionState;
  } | null>(null);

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

  readonly fieldGroups = [
    { title: 'Persönliche Angaben', fields: this.fields.slice(0, 2) },
    { title: 'Kontaktdaten', fields: this.fields.slice(2, 4) },
    { title: 'Beruf', fields: this.fields.slice(4) }
  ];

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

        return this.reloadDetails$.pipe(
          startWith(false),
          switchMap(afterStatusChange => this.employeeService.findDetailsById(id).pipe(
          map(employee => wrap({ status: 'success', employee })),
          catchError((error: unknown) => of(wrap({
            status: 'error', message: afterStatusChange
              ? 'Der Beschäftigungsstatus wurde gespeichert, aber die Details konnten nicht neu geladen werden. Bitte öffne den Mitarbeiter erneut.'
              : this.resolveErrorMessage(error)
          }))),
          startWith(wrap({ status: 'loading', afterStatusChange }))
          ))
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

  readonly submission = computed<SubmissionState>(() => {
    const result = this.submissionResult();
    return result && this.belongsToCurrentEdit(result.context)
      ? result.state : { status: 'idle' };
  });

  readonly submitting = computed(() => this.submission().status === 'submitting');

  readonly statusChange = computed<StatusChangeState>(() => {
    const result = this.statusChangeResult();
    return result && this.belongsToCurrentEdit(result.context)
      ? result.state : { status: 'idle' };
  });

  readonly statusBusy = computed(() =>
    this.statusChange().status === 'confirming' || this.statusChange().status === 'submitting'
  );

  readonly editingSelf = computed(() =>
    this.employeeId() !== null && this.employeeId() === this.authService.currentUser()?.employeeId
  );

  readonly archive = computed<ArchiveState>(() => {
    const result = this.archiveResult();
    return result && this.belongsToCurrentEdit(result.context)
      ? result.state : { status: 'idle' };
  });

  readonly archiveBusy = computed(() =>
    this.archive().status === 'confirming' || this.archive().status === 'submitting'
  );

  readonly archiveIdentityKnown = computed(() =>
    this.authService.currentUser()?.employeeId != null
  );

  constructor() {
    this.employeeForm.disable({ emitEvent: false });

    effect(() => {
      const state = this.state();
      this.saveSubscription?.unsubscribe();
      this.statusSubscription?.unsubscribe();
      this.archiveSubscription?.unsubscribe();
      this.submissionResult.set(null);
      this.statusChangeResult.set(null);
      this.archiveResult.set(null);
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

  onSubmit(): void {
    const context = this.result();
    if (!context || context.state.status !== 'success' ||
        !this.belongsToCurrentEdit(context) || this.employeeForm.disabled ||
        this.submitting() || this.statusBusy() || this.archiveBusy() ||
        this.archive().status === 'success' || this.submission().status === 'success') {
      return;
    }
    this.employeeForm.markAllAsTouched();
    if (this.employeeForm.invalid || context.id === null) {
      return;
    }

    const value = this.employeeForm.getRawValue();
    const request: EmployeeUpdateRequest = {
      firstName: value.firstName.trim(),
      lastName: value.lastName.trim(),
      phone: value.phone.trim(),
      email: value.email.trim() || null,
      jobTitle: value.jobTitle.trim() || null
    };
    const selfPhoneChanged = this.editingSelf() &&
      request.phone !== context.state.employee.phone &&
      `+221${request.phone}` !== context.state.employee.phone;

    this.submissionResult.set({ context, state: { status: 'submitting' } });
    this.employeeForm.disable({ emitEvent: false });

    this.saveSubscription = this.employeeService.update(context.id, request)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: employee => {
          if (!this.belongsToCurrentEdit(context)) {
            return;
          }
          this.submissionResult.set({ context, state: { status: 'success', employee } });
          this.employeeForm.reset(undefined, { emitEvent: false });
          if (selfPhoneChanged) {
            this.authService.logout();
          }
        },
        error: (error: unknown) => {
          if (!this.belongsToCurrentEdit(context)) {
            return;
          }
          this.employeeForm.enable({ emitEvent: false });
          this.submissionResult.set({ context, state: {
            status: 'error', message: this.resolveSaveErrorMessage(error)
          } });
        }
      });
  }

  requestStatusChange(): void {
    const context = this.result();
    if (!context || context.state.status !== 'success' || context.id === null ||
        !this.belongsToCurrentEdit(context) || this.employeeForm.disabled ||
        this.employeeForm.dirty || this.submitting() || this.statusBusy() || this.archiveBusy() ||
        this.archive().status === 'success' ||
        this.submission().status === 'success') {
      return;
    }
    const target = context.state.employee.employmentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.statusChangeResult.set({ context, state: { status: 'confirming', target } });
    this.employeeForm.disable({ emitEvent: false });
  }

  cancelStatusChange(): void {
    const pending = this.statusChangeResult();
    if (!pending || pending.state.status !== 'confirming' || !this.belongsToCurrentEdit(pending.context)) {
      return;
    }
    this.statusChangeResult.set(null);
    this.employeeForm.enable({ emitEvent: false });
  }

  confirmStatusChange(): void {
    const pending = this.statusChangeResult();
    if (!pending || pending.state.status !== 'confirming' ||
        !this.belongsToCurrentEdit(pending.context) || pending.context.id === null ||
        this.employeeForm.dirty || this.submitting() || this.archiveBusy() || this.archive().status === 'success') {
      return;
    }
    const { context } = pending;
    const target = pending.state.target;
    const editingSelf = this.editingSelf();
    this.statusChangeResult.set({ context, state: { status: 'submitting', target } });

    this.statusSubscription = this.employeeService.updateStatus(pending.context.id, {
      employmentStatus: target
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        if (!this.belongsToCurrentEdit(context)) {
          return;
        }
        if (editingSelf) {
          this.authService.logout();
          return;
        }
        this.reloadDetails$.next(true);
      },
      error: (error: unknown) => {
        if (!this.belongsToCurrentEdit(context)) {
          return;
        }
        this.employeeForm.enable({ emitEvent: false });
        this.statusChangeResult.set({ context, state: {
          status: 'error', message: this.resolveStatusErrorMessage(error)
        } });
      }
    });
  }

  private resolveStatusErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 400: return 'Ungültige Statusänderung. Bitte lade die Mitarbeiterdaten erneut.';
        case 401: return 'Deine Sitzung ist abgelaufen.';
        case 403: return 'Keine Berechtigung zum Ändern des Beschäftigungsstatus.';
        case 404: return 'Mitarbeiter nicht gefunden. Bitte überprüfe die Mitarbeiterliste.';
        case 409: return error.error?.message === 'At least one enabled administrator must remain'
          ? 'Mindestens ein anmeldungsfähiger Administrator muss erhalten bleiben. Diese Statusänderung ist nicht möglich.'
          : 'Der Beschäftigungsstatus konnte wegen eines Konflikts nicht geändert werden. Bitte lade die Mitarbeiterdaten erneut.';
        case 0: return 'Keine Verbindung zum Server. Bitte prüfe den gespeicherten Beschäftigungsstatus vor einem erneuten Versuch.';
      }
    }
    return 'Der Beschäftigungsstatus konnte nicht sicher geändert werden. Bitte prüfe den gespeicherten Status vor einem erneuten Versuch.';
  }

  requestArchive(): void {
    const context = this.result();
    if (!context || context.state.status !== 'success' || context.id === null ||
        !this.belongsToCurrentEdit(context) || !this.archiveIdentityKnown() || this.editingSelf() ||
        this.employeeForm.disabled || this.employeeForm.dirty || this.submitting() || this.statusBusy() ||
        this.archiveBusy() || this.archive().status === 'success' || this.submission().status === 'success') {
      return;
    }
    this.archiveResult.set({ context, state: { status: 'confirming' } });
    this.employeeForm.disable({ emitEvent: false });
  }

  cancelArchive(): void {
    const pending = this.archiveResult();
    if (!pending || pending.state.status !== 'confirming' || !this.belongsToCurrentEdit(pending.context)) {
      return;
    }
    this.archiveResult.set(null);
    this.employeeForm.enable({ emitEvent: false });
  }

  confirmArchive(): void {
    const pending = this.archiveResult();
    if (!pending || pending.state.status !== 'confirming' || pending.context.id === null ||
        !this.belongsToCurrentEdit(pending.context) || !this.archiveIdentityKnown() || this.editingSelf() ||
        this.employeeForm.dirty || this.submitting() || this.statusBusy()) {
      return;
    }
    const { context } = pending;
    this.archiveResult.set({ context, state: { status: 'submitting' } });
    this.archiveSubscription = this.employeeService.archive(pending.context.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: result => {
          if (!this.belongsToCurrentEdit(context)) return;
          if (result !== 'OK') {
            this.employeeForm.enable({ emitEvent: false });
            this.archiveResult.set({ context, state: { status: 'error',
              message: 'Die Archivierung konnte nicht sicher bestätigt werden. Bitte prüfe die Mitarbeiterliste vor einem erneuten Versuch.'
            } });
            return;
          }
          this.archiveResult.set({ context, state: { status: 'success' } });
          this.employeeForm.reset(undefined, { emitEvent: false });
        },
        error: (error: unknown) => {
          if (!this.belongsToCurrentEdit(context)) return;
          this.employeeForm.enable({ emitEvent: false });
          this.archiveResult.set({ context, state: { status: 'error', message: this.resolveArchiveErrorMessage(error) } });
        }
      });
  }

  private resolveArchiveErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 400: return 'Ungültige Archivierungsanfrage. Bitte öffne den Mitarbeiter erneut.';
        case 401: return 'Deine Sitzung ist abgelaufen.';
        case 403: return 'Keine Berechtigung zum Archivieren. Eine Selbstarchivierung ist nicht erlaubt.';
        case 404: return 'Mitarbeiter nicht gefunden. Bitte überprüfe die Mitarbeiterliste.';
        case 409: return error.error?.message === 'At least one enabled administrator must remain'
          ? 'Der letzte anmeldungsfähige Administrator darf nicht archiviert werden.'
          : 'Der Mitarbeiter kann nicht archiviert werden, solange offene oder laufende Aufträge bestehen.';
        case 0: return 'Keine Verbindung zum Server. Bitte prüfe die Mitarbeiterliste vor einem erneuten Versuch.';
      }
    }
    return 'Die Archivierung konnte nicht sicher bestätigt werden. Bitte prüfe die Mitarbeiterliste vor einem erneuten Versuch.';
  }

  private belongsToCurrentEdit(context: EmployeeEditResult): boolean {
    return this.result() === context && this.employeeId() === context.id &&
      this.belongsToCurrentSession(context.session);
  }

  private resolveSaveErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 400: return 'Ungültige Eingaben. Bitte überprüfe die Formulardaten.';
        case 401: return 'Deine Sitzung ist abgelaufen.';
        case 403: return 'Keine Berechtigung zum Bearbeiten von Mitarbeitern.';
        case 404: return 'Mitarbeiter nicht gefunden. Bitte überprüfe die Mitarbeiterliste.';
        case 409: return 'Telefonnummer oder E-Mail-Adresse ist bereits vergeben.';
        case 0: return 'Keine Verbindung zum Server. Bitte prüfe die gespeicherten Mitarbeiterdaten vor einem erneuten Versuch.';
        default: return 'Änderungen konnten nicht sicher gespeichert werden. Bitte prüfe die gespeicherten Mitarbeiterdaten vor einem erneuten Versuch.';
      }
    }
    return 'Ein unerwarteter Fehler ist aufgetreten. Bitte prüfe die gespeicherten Mitarbeiterdaten vor einem erneuten Versuch.';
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
