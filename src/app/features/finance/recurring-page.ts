import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { combineLatest, debounceTime, distinctUntilChanged } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import type { RecurringTranslationKey } from '../../core/i18n/recurring-translations';
import { AppIcon } from '../../shared/ui/app-icon';
import { LocalizedMonthInput } from '../../shared/ui/localized-month-input';
import { ConfirmationService, LeaveDecision } from '../../shared/ui/confirmation.service';
import { sessionResource } from '../../shared/workflow/session-resource';
import { routeId } from '../../shared/workflow/contracts';
import {
  RecurringApi,
  RecurringTerms,
  RecurringTemplate,
  RecurringPreview,
  RecurringEvent,
  validDate,
  validMonth,
} from './recurring-api';
import { RecurringSubmissionService, RecurringAction } from './recurring-submission.service';
import { FinanceCommandLock } from './finance-command-lock';
import { ExpenseApi } from './expense-api';
import { expenseAmount } from './finance-amount';
import { todayInDakar } from './finance-page';

const monthIndex = (v: string) => Number(v.slice(0, 4)) * 12 + Number(v.slice(5, 7)) - 1;
const monthFromIndex = (v: number) =>
  String(Math.floor(v / 12)).padStart(4, '0') + '-' + String((v % 12) + 1).padStart(2, '0');
export function nextRecurringRevision(t: RecurringTemplate): string {
  const step = { MONTHLY: 1, QUARTERLY: 3, YEARLY: 12 }[t.interval],
    anchor = monthIndex(t.startMonth);
  const minimum = Math.max(
    monthIndex(todayInDakar().slice(0, 7)) + 1,
    monthIndex(t.revisions.at(-1)!.effectiveFrom) + step,
  );
  return monthFromIndex(anchor + Math.ceil((minimum - anchor) / step) * step);
}
@Component({
  selector: 'app-recurring-page',
  imports: [RouterLink, ReactiveFormsModule, AppIcon, LocalizedMonthInput],
  templateUrl: './recurring-page.html',
  styleUrl: './recurring-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecurringPage {
  readonly i18n = inject(I18nService);
  private readonly auth = inject(AuthService);
  private readonly api = inject(RecurringApi);
  private readonly expenseApi = inject(ExpenseApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroy = inject(DestroyRef);
  private readonly confirmations = inject(ConfirmationService);
  readonly submission = inject(RecurringSubmissionService);
  readonly commands = inject(FinanceCommandLock);
  readonly allowed = computed(() => this.auth.isAuthenticated() && this.auth.role() === 'ADMIN');
  readonly id = signal<number | null>(null);
  readonly period = signal<string | null>(null);
  readonly creating = signal(false);
  readonly invalidRoute = signal(false);
  readonly editing = signal(false);
  readonly operation = signal<'adopt' | 'skip' | 'restore' | null>(null);
  readonly stateChange = signal<'PAUSE' | 'RESUME' | null>(null);
  readonly page = signal(0);
  readonly eventPage = signal(0);
  readonly term = signal('');
  readonly stateFilter = signal('');
  readonly error = signal(false);
  readonly query = new FormControl('', { nonNullable: true });
  readonly listMode = computed(() => !this.creating() && !this.id() && !this.invalidRoute());
  readonly idle = computed(() => this.submission.state().phase === 'idle');
  readonly mutable = computed(() => this.allowed() && this.idle() && !this.commands.current());
  readonly otherOperation = computed(() =>
    this.commands.current()?.area === 'expense' ? this.commands.current() : null,
  );
  readonly categories = sessionResource(this.allowed, signal('categories'), () =>
    this.expenseApi.categories(),
  );
  readonly list = sessionResource(
    computed(() => this.allowed() && this.listMode()),
    computed(() => JSON.stringify([this.page(), this.term(), this.stateFilter()])),
    () => this.api.list(this.page(), this.term(), this.stateFilter()),
  );
  readonly detail = sessionResource(
    computed(() => this.allowed() && !!this.id() && !this.invalidRoute()),
    computed(() => String(this.id())),
    () => this.api.read(this.id()!),
  );
  readonly preview = sessionResource(
    computed(() => this.allowed() && !!this.id() && !!this.period() && !this.invalidRoute()),
    computed(() => this.id() + ':' + this.period()),
    () => this.api.preview(this.id()!, this.period()!),
  );
  readonly range = signal({
    from: todayInDakar().slice(0, 7) + '-01',
    to: this.monthEnd(todayInDakar().slice(0, 7)),
    future: false,
    paused: false,
    decided: false,
  });
  readonly periods = sessionResource(
    computed(
      () =>
        this.allowed() && !!this.id() && !this.period() && !this.invalidRoute() && !this.creating(),
    ),
    computed(() => JSON.stringify([this.id(), this.range()])),
    () => {
      const r = this.range();
      return this.api.periods(this.id()!, r.from, r.to, r.future, r.paused, r.decided);
    },
  );
  readonly events = sessionResource(
    computed(() => this.allowed() && !!this.id() && !this.invalidRoute()),
    computed(() => this.id() + ':' + this.period() + ':' + this.eventPage()),
    () => this.api.events(this.id()!, this.eventPage(), this.period()),
  );
  readonly templateForm = new FormGroup({
    categoryId: new FormControl('', { nonNullable: true, validators: Validators.required }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(255)],
    }),
    recipient: new FormControl('', { nonNullable: true, validators: Validators.maxLength(255) }),
    interval: new FormControl('MONTHLY', { nonNullable: true }),
    startMonth: new FormControl(todayInDakar().slice(0, 7), { nonNullable: true }),
    amountMode: new FormControl('FIXED', { nonNullable: true }),
    amount: new FormControl('', { nonNullable: true }),
    dueDay: new FormControl('5', { nonNullable: true }),
    monthEnd: new FormControl(false, { nonNullable: true }),
    endMonth: new FormControl('', { nonNullable: true }),
    effectiveFrom: new FormControl('', { nonNullable: true }),
    reason: new FormControl('', { nonNullable: true, validators: Validators.maxLength(500) }),
  });
  readonly occurrenceForm = new FormGroup({
    amount: new FormControl('', { nonNullable: true }),
    documentDate: new FormControl(todayInDakar(), { nonNullable: true }),
    dueDate: new FormControl('', { nonNullable: true }),
    reference: new FormControl('', { nonNullable: true, validators: Validators.maxLength(120) }),
    reason: new FormControl('', { nonNullable: true, validators: Validators.maxLength(500) }),
  });
  readonly reason = new FormControl('', { nonNullable: true });
  readonly filterForm = new FormGroup({
    from: new FormControl(this.range().from, { nonNullable: true }),
    to: new FormControl(this.range().to, { nonNullable: true }),
    future: new FormControl(false, { nonNullable: true }),
    paused: new FormControl(false, { nonNullable: true }),
    decided: new FormControl(false, { nonNullable: true }),
  });
  private initializedId: number | null = null;
  private processed = '';
  constructor() {
    combineLatest([this.route.paramMap, this.route.data])
      .pipe(takeUntilDestroyed())
      .subscribe(([params, data]) => {
        const id = params.get('id'),
          period = params.get('period');
        this.id.set(routeId(id));
        this.period.set(period && validMonth(period) ? period : null);
        this.creating.set(data['create'] === true);
        this.invalidRoute.set((!!id && !routeId(id)) || (!!period && !validMonth(period)));
        this.editing.set(false);
        this.operation.set(null);
        this.stateChange.set(null);
        this.eventPage.set(0);
        this.error.set(false);
        this.resetDrafts();
      });
    this.query.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((value) => {
        if (this.allowed()) {
          this.page.set(0);
          this.term.set(value.trim().slice(0, 100));
        }
      });
    effect(() => {
      const t = this.detail.data();
      untracked(() => {
        if (t && this.initializedId !== t.id) {
          this.initializedId = t.id;
          const current = todayInDakar().slice(0, 7),
            from =
              t.startMonth > monthFromIndex(monthIndex(current) - 11)
                ? t.startMonth
                : monthFromIndex(monthIndex(current) - 11);
          const to = t.startMonth > current ? this.monthEnd(t.startMonth) : this.monthEnd(current);
          const value = { from: from + '-01', to, future: false, paused: false, decided: false };
          this.range.set(value);
          this.filterForm.reset(value);
        }
      });
    });
    let owner = this.auth.currentUser();
    effect(() => {
      const current = this.auth.currentUser();
      untracked(() => {
        if (current !== owner) {
          owner = current;
          this.resetDrafts();
          this.editing.set(false);
          this.operation.set(null);
          this.stateChange.set(null);
        }
      });
    });
    effect(() => {
      const s = this.submission.state();
      untracked(() => {
        if (!this.allowed() || s.phase !== 'verified' || this.processed === s.attempt.key) return;
        this.processed = s.attempt.key;
        if (s.recorded) {
          this.templateForm.markAsPristine();
          this.occurrenceForm.markAsPristine();
          this.reason.markAsPristine();
          this.editing.set(false);
          this.operation.set(null);
          this.stateChange.set(null);
        }
        if (s.preview && s.attempt.templateId===this.id() && s.attempt.period===this.period()
          && (this.operation()==='restore'?s.preview.state!=='SKIPPED':!s.preview.actionable)) {
          this.operation.set(null);
        }
        if (s.recorded && s.attempt.action === 'CREATE' && this.creating() && s.template)
          void this.router.navigate(['/finance/recurring-costs', s.template.id]);
        else this.refresh(true);
      });
    });
  }
  text(key: string): string {
    return this.i18n.text(('recurring.' + key) as RecurringTranslationKey);
  }
  money(value: number | null): string {
    return value === null
      ? this.text('noEstimate')
      : new Intl.NumberFormat(this.i18n.locale(), {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(value) + ' f';
  }
  month(value: string): string {
    return value.split('-').reverse().join('.');
  }
  date(value: string | null): string {
    return this.i18n.date(value);
  }
  time(value: string): string {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Dakar',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .format(new Date(value))
      .replaceAll('/', '.')
      .replace(',', '');
  }
  category(id: number): string {
    const code = this.categories.data()?.find((c) => c.id === id)?.code;
    return code
      ? this.i18n.text(('expense.category.' + code) as 'expense.category.RENT')
      : '#' + id;
  }
  terms(t: RecurringTemplate): RecurringTerms {
    return (
      [...t.revisions].reverse().find((r) => r.effectiveFrom <= todayInDakar().slice(0, 7))
        ?.terms ?? t.revisions[0].terms
    );
  }
  private monthEnd(value: string): string {
    const [year, month] = value.split('-').map(Number);
    return value + '-' + String(new Date(Date.UTC(year, month, 0)).getUTCDate()).padStart(2, '0');
  }
  private resetDrafts(): void {
    this.templateForm.reset({
      categoryId: '',
      description: '',
      recipient: '',
      interval: 'MONTHLY',
      startMonth: todayInDakar().slice(0, 7),
      amountMode: 'FIXED',
      amount: '',
      dueDay: '5',
      monthEnd: false,
      endMonth: '',
      effectiveFrom: '',
      reason: '',
    });
    this.occurrenceForm.reset({
      amount: '',
      documentDate: todayInDakar(),
      dueDate: '',
      reference: '',
      reason: '',
    });
    this.reason.reset('');
  }
  filterState(value: string): void {
    if (this.allowed() && ['', 'ACTIVE', 'PAUSED'].includes(value)) {
      this.page.set(0);
      this.stateFilter.set(value);
    }
  }
  move(which: 'list' | 'events', step: number): void {
    const r = which === 'list' ? this.list : this.events,
      index = which === 'list' ? this.page : this.eventPage;
    const result = r.data();
    if (
      this.allowed() &&
      result &&
      !r.loading() &&
      index() + step >= 0 &&
      index() + step < result.totalPages
    )
      index.update((n) => n + step);
  }
  applyRange(): void {
    if (!this.allowed()) return;
    const v = this.filterForm.getRawValue();
    if (
      !validDate(v.from) ||
      !validDate(v.to) ||
      v.from > v.to ||
      monthIndex(v.to.slice(0, 7)) - monthIndex(v.from.slice(0, 7)) > 119
    ) {
      this.error.set(true);
      return;
    }
    this.error.set(false);
    this.range.set(v);
  }
  beginEdit(): void {
    const t = this.detail.data();
    if (!this.mutable() || !t) return;
    const last = t.revisions.at(-1)!;
    this.templateForm.reset({
      categoryId: String(last.terms.categoryId),
      description: last.terms.description,
      recipient: last.terms.recipient ?? '',
      interval: t.interval,
      startMonth: t.startMonth,
      amountMode: last.terms.amountMode,
      amount: last.terms.amount === null ? '' : String(last.terms.amount),
      dueDay: String(last.terms.dueDay),
      monthEnd: last.terms.monthEnd,
      endMonth: last.terms.endMonth ?? '',
      effectiveFrom: nextRecurringRevision(t),
      reason: '',
    });
    this.editing.set(true);
    this.stateChange.set(null);
    this.error.set(false);
  }
  closeEdit(): void {
    const close = () => {
      this.editing.set(false);
      this.templateForm.markAsPristine();
      this.error.set(false);
    };
    if (this.templateForm.dirty)
      this.confirmations.run(this.text('leaveDraft'), close, this.destroy);
    else close();
  }
  saveTemplate(): void {
    if (!this.mutable()) return;
    const t = this.detail.data(),
      v = this.templateForm.getRawValue(),
      editing = this.editing();
    this.error.set(false);
    const amount = v.amount.trim() ? expenseAmount(v.amount) : null,
      day = v.monthEnd ? 31 : Number(v.dueDay),
      categoryId = Number(v.categoryId);
    if (
      this.templateForm.invalid ||
      !['MONTHLY', 'QUARTERLY', 'YEARLY'].includes(v.interval) ||
      !v.description.trim() ||
      !this.categories.data()?.some((c) => c.id === categoryId) ||
      !['FIXED', 'VARIABLE'].includes(v.amountMode) ||
      (v.amount.trim() && (amount === null || amount <= 0)) ||
      (v.amountMode === 'FIXED' && amount === null) ||
      (!v.monthEnd && !/^\d{1,2}$/.test(v.dueDay)) ||
      !Number.isInteger(day) ||
      day < 1 ||
      day > 31 ||
      !validMonth(v.startMonth) ||
      (v.endMonth && (!validMonth(v.endMonth) || v.endMonth < (t?.startMonth ?? v.startMonth))) ||
      (editing &&
        (!t ||
          !v.reason.trim() ||
          !validMonth(v.effectiveFrom) ||
          v.effectiveFrom < nextRecurringRevision(t) ||
          (monthIndex(v.effectiveFrom) - monthIndex(t.startMonth)) %
            { MONTHLY: 1, QUARTERLY: 3, YEARLY: 12 }[t.interval] !==
            0)) ||
      (!editing && !this.creating())
    ) {
      this.templateForm.markAllAsTouched();
      this.error.set(true);
      return;
    }
    const terms = {
      categoryId,
      description: v.description.trim(),
      recipient: v.recipient.trim() || null,
      amountMode: v.amountMode,
      amount,
      dueDay: day,
      monthEnd: v.monthEnd,
      endMonth: v.endMonth || null,
    };
    const body = editing
      ? {
          expectedVersion: t!.version,
          effectiveFrom: v.effectiveFrom,
          terms,
          reason: v.reason.trim(),
        }
      : { interval: v.interval, startMonth: v.startMonth, terms };
    const message =
      this.text(editing ? 'confirmEdit' : 'confirmCreate') +
      '\n' +
      terms.description +
      ' · ' +
      this.text(v.interval) +
      ' · ' +
      this.money(amount) +
      '\n' +
      this.month(editing ? v.effectiveFrom : v.startMonth) +
      (v.reason ? '\n' + v.reason : '');
    this.confirmations.run(
      message,
      () => {
        if (!this.mutable() || this.detail.data() !== t || this.editing() !== editing) return;
        this.begin(editing ? 'EDIT' : 'CREATE', editing ? t!.id : null, null, body);
      },
      this.destroy,
    );
  }
  chooseState(action: 'PAUSE' | 'RESUME'): void {
    if (!this.mutable() || !this.detail.data()) return;
    this.stateChange.set(action);
    this.reason.reset('');
    this.editing.set(false);
    this.error.set(false);
  }
  submitState(): void {
    const t = this.detail.data(),
      action = this.stateChange(),
      reason = this.reason.value.trim();
    if (!this.mutable() || !t || !action) return;
    if (!reason || reason.length > 500) {
      this.error.set(true);
      return;
    }
    this.confirmations.run(
      this.text(action === 'PAUSE' ? 'confirmPause' : 'confirmResume') + '\n' + reason,
      () => {
        if (!this.mutable() || this.detail.data() !== t || this.stateChange() !== action) return;
        this.begin(action, t.id, null, { expectedVersion: t.version, reason });
      },
      this.destroy,
      action === 'PAUSE',
    );
  }
  choosePeriod(action: 'adopt' | 'skip' | 'restore'): void {
    const p = this.preview.data();
    if (
      !this.mutable() ||
      !p ||
      (action === 'restore' && p.state !== 'SKIPPED') ||
      (action !== 'restore' && !p.actionable)
    )
      return;
    this.operation.set(action);
    this.occurrenceForm.reset({
      amount:
        action === 'adopt' && p.suggestion.terms.amountMode === 'FIXED'
          ? String(p.suggestion.terms.amount)
          : '',
      documentDate: todayInDakar(),
      dueDate: p.suggestion.dueDate,
      reference: '',
      reason: '',
    });
    this.error.set(false);
  }
  closePeriod(): void {
    const close = () => {
      this.operation.set(null);
      this.occurrenceForm.markAsPristine();
      this.error.set(false);
    };
    if (this.occurrenceForm.dirty)
      this.confirmations.run(this.text('leaveDraft'), close, this.destroy);
    else close();
  }
  reasonRequired(): boolean {
    const p = this.preview.data(),
      v = this.occurrenceForm.getRawValue(),
      amount = expenseAmount(v.amount);
    return (
      this.operation() !== 'adopt' ||
      (!!p &&
        ((p.suggestion.terms.amountMode === 'FIXED' && amount !== p.suggestion.terms.amount) ||
          v.dueDate !== p.suggestion.dueDate))
    );
  }
  submitPeriod(): void {
    const p = this.preview.data(),
      action = this.operation();
    if (!this.mutable() || !p || !action) return;
    const v = this.occurrenceForm.getRawValue(),
      amount = expenseAmount(v.amount),
      reason = v.reason.trim();
    this.error.set(false);
    if (
      this.occurrenceForm.invalid ||
      reason.length > 500 ||
      (this.reasonRequired() && !reason) ||
      (action === 'restore' && p.state !== 'SKIPPED') ||
      (action !== 'restore' && !p.actionable) ||
      (action === 'adopt' &&
        (amount === null ||
          amount <= 0 ||
          !validDate(v.documentDate) ||
          v.documentDate > todayInDakar() ||
          v.documentDate < '1900-01-01' ||
          !validDate(v.dueDate) ||
          v.dueDate < '1900-01-01' ||
          v.dueDate > '9998-12-31'))
    ) {
      this.error.set(true);
      this.occurrenceForm.markAllAsTouched();
      return;
    }
    const common = {
      expectedVersion: p.suggestion.templateVersion,
      expectedOccurrenceVersion: p.occurrenceVersion,
      expectedRevisionId: p.suggestion.revisionId,
    };
    const body =
      action === 'adopt'
        ? {
            ...common,
            amount,
            documentDate: v.documentDate,
            dueDate: v.dueDate,
            reference: v.reference.trim() || null,
            reason: reason || null,
          }
        : { ...common, reason };
    const message =
      this.text(
        action === 'adopt' ? 'confirmAdopt' : action === 'skip' ? 'confirmSkip' : 'confirmRestore',
      ) +
      '\n' +
      p.suggestion.terms.description +
      ' · ' +
      this.month(p.suggestion.periodStart) +
      (action === 'adopt'
        ? '\n' +
          this.money(amount) +
          '\n' +
          this.text('reviewedDocument') +
          ': ' +
          this.date(v.documentDate) +
          ' · ' +
          this.text('reviewedDue') +
          ': ' +
          this.date(v.dueDate)
        : '') +
      (reason ? '\n' + reason : '');
    this.confirmations.run(
      message,
      () => {
        if (!this.mutable() || this.preview.data() !== p || this.operation() !== action) return;
        this.begin(
          action.toUpperCase() as RecurringAction,
          p.suggestion.templateId,
          p.suggestion.periodStart,
          body,
          p,
        );
      },
      this.destroy,
      action === 'skip',
    );
  }
  private begin(
    action: RecurringAction,
    id: number | null,
    period: string | null,
    body: unknown,
    preview: RecurringPreview | null = null,
  ): void {
    if (!this.submission.start(action, id, period, body, preview)) this.error.set(true);
  }
  acknowledge(): void {
    this.submission.acknowledge();
  }
  refresh(force = false): void {
    if (!this.allowed()) return;
    const load = () => {
      if (!this.allowed()) return;
      if (this.listMode()) this.list.refresh();
      else {
        this.detail.refresh();
        this.preview.refresh();
        this.periods.refresh();
        this.events.refresh();
      }
    };
    if (!force && (this.templateForm.dirty || this.occurrenceForm.dirty || this.reason.dirty))
      this.confirmations.run(
        this.text('leaveDraft'),
        () => {
          this.resetDrafts();
          this.editing.set(false);
          this.operation.set(null);
          this.stateChange.set(null);
          load();
        },
        this.destroy,
      );
    else load();
  }
  snapshot(value: string | null): string {
    if (!value) return '—';
    try {
      const data = JSON.parse(value);
      if (Array.isArray(data.revisions)) {
        const last = data.revisions.at(-1);
        return (
          (last?.terms.description ?? '') +
          ' · ' +
          this.money(last?.terms.amount ?? null) +
          ' · ' +
          this.text(data.paused ? 'paused' : 'active') +
          ' · v' +
          data.version
        );
      }
      return this.month(data.periodStart) + ' · ' + this.text(data.state) + ' · v' + data.version;
    } catch {
      return '—';
    }
  }
  canLeave(): LeaveDecision {
    return !this.allowed()
      ? true
      : this.confirmations.sequence([
          () =>
            this.submission.blocking()
              ? this.confirmations.confirm(this.text('leaveUncertain'))
              : true,
          () =>
            this.templateForm.dirty || this.occurrenceForm.dirty || this.reason.dirty
              ? this.confirmations.confirm(this.text('leaveDraft'))
              : true,
        ]);
  }
}
