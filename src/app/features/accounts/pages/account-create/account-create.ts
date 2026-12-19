import { I18nService } from '../../../../core/i18n/i18n.service';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { distinctUntilChanged, startWith, Subscription } from 'rxjs';
import { AuthService } from '../../../../core/auth/auth.service';
import { ACCESS_POLICY, hasAllowedRole } from '../../../../core/auth/access-policy';
import { PageResponse } from '../../../../shared/models/page-response';
import { AccountCandidate, AccountCreatedResponse } from '../../models/account.models';
import { AccountService } from '../../services/account.service';

export const accountPasswordValidator: ValidatorFn = control => {
  const value: unknown = control.value;
  return typeof value === 'string' && value.trim().length > 0 && value.length >= 8 && value.length <= 64 &&
    new TextEncoder().encode(value).length <= 72 ? null : { passwordRules: true };
};
const roleValidator: ValidatorFn = control => ['EMPLOYEE', 'MANAGER'].includes(control.value) ? null : { role: true };

@Component({ selector: 'app-account-create', imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './account-create.html', styleUrl: './account-create.scss', changeDetection: ChangeDetectionStrategy.OnPush })
export class AccountCreate implements OnInit {
  readonly i18n=inject(I18nService);
  private readonly service = inject(AccountService);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  readonly allowed = computed(() => this.auth.isAuthenticated() && hasAllowedRole(this.auth.role(), ACCESS_POLICY.accounts));
  private readonly context = computed(() => ({ user: this.auth.currentUser(), version: this.auth.getSessionVersion(), allowed: this.allowed() }));
  private readonly changes = toObservable(this.context);
  private readonly owner = signal<ReturnType<typeof this.context> | null>(null);
  private load?: Subscription;
  private write?: Subscription;
  private readonly pageState = signal<PageResponse<AccountCandidate> | null>(null);
  private readonly busy = signal(false);
  private readonly sending = signal(false);
  private readonly failure = signal<string | null>(null);
  private readonly loadFailure = signal<string | null>(null);
  private readonly result = signal<AccountCreatedResponse | null>(null);
  private readonly visible = computed(() => this.current());
  readonly page = computed(() => this.visible() ? this.pageState() : null);
  readonly loading = computed(() => this.visible() && this.busy());
  readonly submitting = computed(() => this.visible() && this.sending());
  readonly error = computed(() => this.visible() ? this.failure() : null);
  readonly loadingError = computed(() => this.visible() ? this.loadFailure() : null);
  readonly created = computed(() => this.visible() ? this.result() : null);
  readonly form = new FormGroup({
    employeeId: new FormControl<number | null>(null, [Validators.required, control =>
      Number.isSafeInteger(control.value) && control.value > 0 ? null : { employee: true }]),
    role: new FormControl<'EMPLOYEE' | 'MANAGER'>('EMPLOYEE', { nonNullable: true, validators: [roleValidator] }),
    password: new FormControl('', { nonNullable: true, validators: [accountPasswordValidator] }),
    confirmation: new FormControl('', { nonNullable: true, validators: [Validators.required] })
  }, { validators: group => group.get('password')?.value === group.get('confirmation')?.value ? null : { mismatch: true } });

  ngOnInit(): void {
    this.destroyRef.onDestroy(() => this.form.reset());
    this.changes.pipe(startWith(this.context()), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef)).subscribe(context => {
      this.load?.unsubscribe(); this.write?.unsubscribe();
      this.owner.set(context); this.form.reset(); this.form.disable(); this.pageState.set(null);
      this.busy.set(false); this.sending.set(false); this.failure.set(null); this.loadFailure.set(null); this.result.set(null);
      if (context.allowed) this.loadCandidates(0);
    });
  }

  loadCandidates(index = 0): void {
    if (!this.current() || this.sending() || !Number.isSafeInteger(index) || index < 0 || index > 2147483647) return;
    const owner = this.owner();
    this.load?.unsubscribe(); this.form.reset(); this.form.disable(); this.failure.set(null);
    this.loadFailure.set(null); this.result.set(null); this.pageState.set(null); this.busy.set(true);
    this.load = this.service.candidates(index, 20).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: page => {
        if (!this.current(owner)) return;
        const last = Math.max(0, page.totalPages - 1);
        if (index > last) { this.loadCandidates(last); return; }
        this.pageState.set(page); this.busy.set(false);
        if (page.content.length > 0) this.form.enable();
      },
      error: () => {
        if (!this.current(owner)) return;
        this.busy.set(false); this.loadFailure.set('Mitarbeiter konnten nicht geladen werden. Bitte erneut versuchen.');
      }
    });
  }

  submit(): void {
    if (!this.current() || this.busy() || this.sending() || this.result() || !this.pageState()) return;
    this.form.markAllAsTouched();
    const value = this.form.getRawValue();
    const candidate = this.pageState()?.content.find(employee => employee.id === value.employeeId);
    if (this.form.invalid || this.form.disabled || !candidate || !['EMPLOYEE', 'MANAGER'].includes(value.role)) return;
    const owner = this.owner();
    const request = { employeeId: candidate.id, role: value.role, password: value.password };
    this.form.controls.password.reset(); this.form.controls.confirmation.reset(); this.form.disable();
    this.failure.set(null); this.sending.set(true);
    this.write = this.service.create(request).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: response => {
        if (!this.current(owner)) return;
        this.sending.set(false);
        if (!response || !Number.isSafeInteger(response.id) || response.id <= 0 || response.employeeId !== candidate.id ||
            response.role !== request.role || response.accountType !== 'EMPLOYEE' || response.accountStatus !== 'ACTIVE') {
          this.form.enable(); this.failure.set('Die Serverantwort ist unerwartet. Bitte die Kontenliste prüfen, bevor du erneut anlegst.'); return;
        }
        this.form.reset(); this.form.disable(); this.result.set(response);
      },
      error: (error: unknown) => {
        if (!this.current(owner)) return;
        this.sending.set(false); this.form.enable();
        const status = error instanceof HttpErrorResponse ? error.status : null;
        this.failure.set(status === 409 ? 'Mitarbeiter oder Telefonnummer hat bereits ein Konto. Bitte die Auswahl aktualisieren.' :
          status === 403 ? 'Keine Berechtigung oder der Mitarbeiter ist nicht mehr aktiv.' :
          status === 404 ? 'Mitarbeiter nicht mehr verfügbar. Bitte die Auswahl aktualisieren.' :
          status === 400 ? 'Die Angaben wurden abgelehnt. Bitte prüfen und das Passwort erneut eingeben.' :
          'Konto konnte nicht sicher bestätigt werden. Bitte die Kontenliste prüfen, bevor du erneut anlegst.');
      }
    });
  }

  private current(owner = this.owner()): boolean {
    return !!owner && this.allowed() && this.auth.currentUser() === owner.user && this.auth.getSessionVersion() === owner.version;
  }
}
