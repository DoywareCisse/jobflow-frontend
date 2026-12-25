import { Injectable, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, Subject, of, switchMap, takeUntil, throwError, map } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/auth/auth.service';
import { dataOf, object } from '../../shared/workflow/contracts';
import { ExpenseApi, Expense, ExpenseEvent } from './expense-api';
import { FinanceCommandLock } from './finance-command-lock';
import {
  RecurringApi,
  RecurringTemplate,
  RecurringPreview,
  RecurringEvent,
  TemplateReceipt,
  PeriodReceipt,
  recurringBase,
  validMonth,
  validPreview,
  validTemplateReceipt,
  validPeriodReceipt,
} from './recurring-api';

export type RecurringAction = 'CREATE' | 'EDIT' | 'PAUSE' | 'RESUME' | 'ADOPT' | 'SKIP' | 'RESTORE';
type Attempt = {
  action: RecurringAction;
  method: 'POST' | 'PUT';
  url: string;
  body: string;
  key: string;
  templateId: number | null;
  period: string | null;
  preview: string | null;
  user: ReturnType<AuthService['currentUser']>;
  version: number;
};
type Receipt = TemplateReceipt | PeriodReceipt;
type State =
  | { phase: 'idle' }
  | {
      phase: 'sending' | 'checking' | 'uncertain' | 'rejected' | 'verified';
      attempt: Attempt;
      receipt?: Receipt;
      template?: RecurringTemplate;
      preview?: RecurringPreview;
      expense?: Expense;
      recorded?: boolean;
    };
const clean = (v: unknown) => (typeof v === 'string' ? v.trim() || null : null);
function termsEqual(a: unknown, b: unknown): boolean {
  if (!object(a) || !object(b)) return false;
  return (
    ['categoryId', 'amountMode', 'amount', 'dueDay', 'monthEnd', 'endMonth'].every(
      (k) => a[k] === b[k],
    ) &&
    clean(a['description']) === clean(b['description']) &&
    clean(a['recipient']) === clean(b['recipient'])
  );
}
@Injectable({ providedIn: 'root' })
export class RecurringSubmissionService {
  private readonly auth = inject(AuthService);
  private readonly http = inject(HttpClient);
  private readonly api = inject(RecurringApi);
  private readonly expenses = inject(ExpenseApi);
  private readonly guard = inject(FinanceCommandLock);
  private readonly destroy = inject(DestroyRef);
  private readonly cancel = new Subject<void>();
  private readonly raw = signal<State>({ phase: 'idle' });
  readonly state = computed<State>(() => {
    const s = this.raw();
    return s.phase === 'idle' || this.owns(s.attempt) ? s : { phase: 'idle' };
  });
  readonly blocking = computed(() => !['idle', 'verified'].includes(this.state().phase));
  constructor() {
    effect(() => {
      this.auth.currentUser();
      this.auth.role();
      untracked(() => {
        const s = this.raw();
        if (s.phase !== 'idle' && !this.owns(s.attempt)) {
          this.cancel.next();
          this.guard.release(s.attempt.key);
          this.raw.set({ phase: 'idle' });
        }
      });
    });
    const unload = (e: BeforeUnloadEvent) => {
      if (this.blocking()) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', unload);
    this.destroy.onDestroy(() => window.removeEventListener('beforeunload', unload));
  }
  private owns(a: Attempt) {
    return (
      this.auth.isAuthenticated() &&
      this.auth.role() === 'ADMIN' &&
      this.auth.currentUser() === a.user &&
      this.auth.getSessionVersion() === a.version
    );
  }
  start(
    action: RecurringAction,
    templateId: number | null,
    period: string | null,
    body: unknown,
    preview: RecurringPreview | null = null,
  ): boolean {
    if (
      this.state().phase !== 'idle' ||
      !this.auth.isAuthenticated() ||
      this.auth.role() !== 'ADMIN'
    )
      return false;
    const isPeriod = ['ADOPT', 'SKIP', 'RESTORE'].includes(action);
    if (
      !['CREATE', 'EDIT', 'PAUSE', 'RESUME', 'ADOPT', 'SKIP', 'RESTORE'].includes(action) ||
      (action !== 'CREATE' && (!Number.isSafeInteger(templateId) || Number(templateId) <= 0)) ||
      (action === 'CREATE' && templateId !== null) ||
      (isPeriod &&
        (!validMonth(period) ||
          !validPreview(preview) ||
          preview.suggestion.templateId !== templateId ||
          preview.suggestion.periodStart !== period)) ||
      (!isPeriod && period !== null)
    )
      return false;
    let key: string;
    try {
      key = crypto.randomUUID();
    } catch {
      return false;
    }
    const url =
      recurringBase +
      (templateId ? '/' + templateId : '') +
      (isPeriod
        ? '/periods/' + period + '/' + action.toLowerCase()
        : action === 'PAUSE' || action === 'RESUME'
          ? '/' + action.toLowerCase()
          : '');
    const returnTo =
      '/finance/recurring-costs' +
      (templateId ? '/' + templateId : '') +
      (isPeriod ? '/periods/' + period : action === 'CREATE' ? '/create' : '');
    if (!this.guard.acquire(key, 'recurring', returnTo)) return false;
    const attempt = Object.freeze({
      action,
      method: action === 'EDIT' ? ('PUT' as const) : ('POST' as const),
      url,
      body: JSON.stringify(body),
      key,
      templateId,
      period,
      preview: preview ? JSON.stringify(preview) : null,
      user: this.auth.currentUser(),
      version: this.auth.getSessionVersion(),
    });
    this.send(attempt);
    return true;
  }
  replay(): void {
    const s = this.state();
    if (s.phase === 'uncertain' && !s.receipt) this.send(s.attempt);
  }
  refresh(): void {
    const s = this.state();
    if (s.phase === 'rejected' || (s.phase === 'uncertain' && s.receipt)) this.check(s);
  }
  acknowledge(): void {
    const s = this.state();
    if (s.phase === 'verified' || (s.phase === 'rejected' && !s.attempt.templateId)) {
      this.guard.release(s.attempt.key);
      this.raw.set({ phase: 'idle' });
    }
  }
  private send(attempt: Attempt): void {
    if (!this.owns(attempt)) return;
    const uncertain = this.state().phase === 'uncertain';
    this.raw.set({ phase: 'sending', attempt });
    this.http
      .request<unknown>(attempt.method, attempt.url, {
        body: attempt.body,
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attempt.key },
      })
      .pipe(takeUntil(this.cancel), takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (r) => {
          if (!this.owns(attempt)) return;
          let receipt: Receipt;
          try {
            const body = JSON.parse(attempt.body);
            if (attempt.period) {
              const p = dataOf(r, validPeriodReceipt);
              const state =
                attempt.action === 'ADOPT'
                  ? 'ADOPTED'
                  : attempt.action === 'SKIP'
                    ? 'SKIPPED'
                    : 'AVAILABLE';
              if (
                p.templateId !== attempt.templateId ||
                p.periodStart !== attempt.period ||
                p.templateVersion !== body.expectedVersion + 1 ||
                p.occurrenceVersion !== body.expectedOccurrenceVersion + 1 ||
                p.state !== state
              )
                throw Error();
              receipt = p;
            } else {
              const t = dataOf(r, validTemplateReceipt);
              if (
                (attempt.templateId && t.templateId !== attempt.templateId) ||
                t.version !== (attempt.action === 'CREATE' ? 0 : body.expectedVersion + 1)
              )
                throw Error();
              receipt = t;
            }
          } catch {
            this.raw.set({ phase: 'uncertain', attempt });
            return;
          }
          this.check({ phase: 'checking', attempt, receipt });
        },
        error: (e: unknown) => {
          if (!this.owns(attempt)) return;
          const definite =
            !uncertain &&
            e instanceof HttpErrorResponse &&
            [400, 403, 404, 409, 422].includes(e.status) &&
            !String(e.error?.message ?? '').includes('Idempotency-Key');
          this.raw.set({ phase: definite ? 'rejected' : 'uncertain', attempt });
        },
      });
  }
  private check(s: Exclude<State, { phase: 'idle' }>): void {
    if (!this.owns(s.attempt)) return;
    const id = s.receipt?.templateId ?? s.attempt.templateId;
    if (!id) return;
    this.raw.set({ ...s, phase: 'checking' });
    this.api
      .read(id)
      .pipe(
        switchMap((template) => {
          const receipt = s.receipt;
          const minimum = receipt
            ? 'version' in receipt
              ? receipt.version
              : receipt.templateVersion
            : 0;
          if (template.version < minimum) throw Error('Current version precedes receipt');
          if (!receipt) {
            const current: Observable<RecurringPreview | undefined> = s.attempt.period
              ? this.api.preview(id, s.attempt.period)
              : of(undefined);
            return current.pipe(
              map((preview) => ({ template, preview, expense: undefined as Expense | undefined })),
            );
          }
          if (s.attempt.period) {
            const p = receipt as PeriodReceipt;
            return this.findEvent(id, s.attempt.period, (event) =>
              this.periodEventMatches(event, s.attempt, p),
            ).pipe(
              switchMap(() => this.api.preview(id, s.attempt.period!)),
              switchMap((preview) => {
                if (preview.occurrenceVersion < p.occurrenceVersion)
                  throw Error('Current decision precedes receipt');
                const expense: Observable<Expense | undefined> = p.expenseId
                  ? this.verifyExpense(p.expenseId, s.attempt)
                  : of(undefined);
                return expense.pipe(map((value) => ({ template, preview, expense: value })));
              }),
            );
          }
          const t = receipt as TemplateReceipt;
          return this.findEvent(id, null, (event) =>
            this.templateEventMatches(event, s.attempt, t),
          ).pipe(
            map(() => ({
              template,
              preview: undefined,
              expense: undefined as Expense | undefined,
            })),
          );
        }),
        takeUntil(this.cancel),
        takeUntilDestroyed(this.destroy),
      )
      .subscribe({
        next: (data) => {
          if (!this.owns(s.attempt)) return;
          this.raw.set({ ...s, ...data, phase: 'verified', recorded: !!s.receipt });
          this.guard.release(s.attempt.key);
        },
        error: () => {
          if (this.owns(s.attempt))
            this.raw.set({ ...s, phase: s.receipt ? 'uncertain' : 'rejected' });
        },
      });
  }
  private findEvent(
    id: number,
    period: string | null,
    matches: (event: RecurringEvent) => boolean,
    page = 0,
  ): Observable<RecurringEvent> {
    return this.api.events(id, page, period).pipe(
      switchMap((result) => {
        const event = result.content.find(matches);
        return event
          ? of(event)
          : !result.last && page < 100
            ? this.findEvent(id, period, matches, page + 1)
            : throwError(() => Error('Command audit not found'));
      }),
    );
  }
  private templateEventMatches(
    event: RecurringEvent,
    attempt: Attempt,
    receipt: TemplateReceipt,
  ): boolean {
    try {
      const after = JSON.parse(event.afterState),
        body = JSON.parse(attempt.body);
      const action = { CREATE: 'CREATED', EDIT: 'REVISED', PAUSE: 'PAUSED', RESUME: 'RESUMED' }[
        attempt.action as 'CREATE' | 'EDIT' | 'PAUSE' | 'RESUME'
      ];
      if (
        event.action !== action ||
        after.id !== receipt.templateId ||
        after.version !== receipt.version ||
        clean(event.reason) !== clean(body.reason)
      )
        return false;
      if (attempt.action === 'CREATE')
        return (
          after.interval === body.interval &&
          after.startMonth === body.startMonth &&
          Array.isArray(after.revisions) &&
          termsEqual(after.revisions[0]?.terms, body.terms)
        );
      if (attempt.action === 'EDIT')
        return (
          Array.isArray(after.revisions) &&
          after.revisions.some(
            (r: { effectiveFrom: string; terms: unknown }) =>
              r.effectiveFrom === body.effectiveFrom && termsEqual(r.terms, body.terms),
          )
        );
      return after.paused === (attempt.action === 'PAUSE');
    } catch {
      return false;
    }
  }
  private periodEventMatches(
    event: RecurringEvent,
    attempt: Attempt,
    receipt: PeriodReceipt,
  ): boolean {
    try {
      const after = JSON.parse(event.afterState),
        body = JSON.parse(attempt.body);
      return (
        event.action === (attempt.action === 'RESTORE' ? 'RESTORED' : receipt.state) &&
        after.templateId === receipt.templateId &&
        after.periodStart === receipt.periodStart &&
        after.version === receipt.occurrenceVersion &&
        after.state === receipt.state &&
        after.expenseId === receipt.expenseId &&
        after.revisionId === body.expectedRevisionId &&
        clean(event.reason) === clean(body.reason)
      );
    } catch {
      return false;
    }
  }
  private verifyExpense(id: number, attempt: Attempt): Observable<Expense> {
    return this.expenses
      .read(id)
      .pipe(switchMap((expense) => this.findExpenseCreation(id, attempt).pipe(map(() => expense))));
  }
  private findExpenseCreation(id: number, attempt: Attempt, page = 0): Observable<ExpenseEvent> {
    return this.expenses.events(id, page).pipe(
      switchMap((result) => {
        const event = result.content.find((e) => {
          try {
            const expense = JSON.parse(e.afterState),
              body = JSON.parse(attempt.body),
              preview = JSON.parse(attempt.preview!),
              source = expense.source,
              snapshot = JSON.parse(source.templateSnapshot);
            return (
              e.action === 'CREATED_FROM_RECURRING' &&
              expense.id === id &&
              expense.version === 0 &&
              expense.amountDue === body.amount &&
              expense.documentDate === body.documentDate &&
              expense.dueDate === body.dueDate &&
              clean(expense.reference) === clean(body.reference) &&
              clean(e.reason) === clean(body.reason) &&
              source.origin === 'RECURRING' &&
              source.templateId === attempt.templateId &&
              source.periodStart === attempt.period &&
              source.revisionId === body.expectedRevisionId &&
              snapshot.templateId === attempt.templateId &&
              snapshot.periodStart === attempt.period &&
              snapshot.revisionId === body.expectedRevisionId &&
              termsEqual(snapshot.terms, preview.suggestion.terms)
            );
          } catch {
            return false;
          }
        });
        return event
          ? of(event)
          : !result.last && page < 100
            ? this.findExpenseCreation(id, attempt, page + 1)
            : throwError(() => Error('Adopted expense audit does not match command'));
      }),
    );
  }
}
