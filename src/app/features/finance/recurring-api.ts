import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { dataOf, identifier, nullableText, object, pageOf } from '../../shared/workflow/contracts';
import { PageResponse } from '../../shared/models/page-response';
import { finiteMoney } from './expense-api';

export type RecurringInterval = 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
export interface RecurringTerms {
  categoryId: number;
  description: string;
  recipient: string | null;
  amountMode: 'FIXED' | 'VARIABLE';
  amount: number | null;
  dueDay: number;
  monthEnd: boolean;
  endMonth: string | null;
}
export interface RecurringRevision {
  id: number;
  effectiveFrom: string;
  terms: RecurringTerms;
}
export interface RecurringTemplate {
  id: number;
  interval: RecurringInterval;
  startMonth: string;
  version: number;
  paused: boolean;
  createdAt: string;
  actorName: string;
  revisions: RecurringRevision[];
  pauses: { pausedOn: string; resumedOn: string | null }[];
}
export interface RecurringSuggestion {
  templateId: number;
  templateVersion: number;
  revisionId: number;
  periodStart: string;
  periodEnd: string;
  dueDate: string;
  terms: RecurringTerms;
  status: 'DUE' | 'OVERDUE' | 'UPCOMING' | 'PAUSED';
}
export interface RecurringPreview {
  suggestion: RecurringSuggestion;
  state: 'AVAILABLE' | 'SKIPPED' | 'ADOPTED';
  occurrenceVersion: number;
  expenseId: number | null;
  reason: string | null;
  actionable: boolean;
}
export interface RecurringEvent {
  id: number;
  action: string;
  reason: string | null;
  beforeState: string | null;
  afterState: string;
  actorName: string;
  recordedAt: string;
}
export interface TemplateReceipt {
  templateId: number;
  version: number;
}
export interface PeriodReceipt {
  templateId: number;
  templateVersion: number;
  periodStart: string;
  occurrenceVersion: number;
  state: 'ADOPTED' | 'SKIPPED' | 'AVAILABLE';
  expenseId: number | null;
}
export const recurringBase = '/api/finance/recurring-costs';
export const validVersion = (v: unknown): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
export const validMonth = (v: unknown): v is string =>
  typeof v === 'string' &&
  /^\d{4}-(0[1-9]|1[0-2])$/.test(v) &&
  Number(v.slice(0, 4)) >= 1900 &&
  Number(v.slice(0, 4)) <= 9997;
export const validDate = (v: unknown): v is string =>
  typeof v === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  Number.isFinite(Date.parse(v + 'T00:00:00Z')) &&
  new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v;
export const validTerms = (v: unknown): v is RecurringTerms =>
  object(v) &&
  identifier(v['categoryId']) &&
  typeof v['description'] === 'string' &&
  !!v['description'].trim() &&
  nullableText(v['recipient']) &&
  ['FIXED', 'VARIABLE'].includes(String(v['amountMode'])) &&
  (v['amount'] === null
    ? v['amountMode'] === 'VARIABLE'
    : finiteMoney(v['amount']) && v['amount'] > 0) &&
  typeof v['dueDay'] === 'number' &&
  Number.isInteger(v['dueDay']) &&
  v['dueDay'] >= 1 &&
  v['dueDay'] <= 31 &&
  typeof v['monthEnd'] === 'boolean' &&
  (!v['monthEnd'] || v['dueDay'] === 31) &&
  (v['endMonth'] === null || validMonth(v['endMonth']));
export const validTemplate = (v: unknown): v is RecurringTemplate => {
  if (
    !object(v) ||
    !identifier(v['id']) ||
    !['MONTHLY', 'QUARTERLY', 'YEARLY'].includes(String(v['interval'])) ||
    !validMonth(v['startMonth']) ||
    !validVersion(v['version']) ||
    typeof v['paused'] !== 'boolean' ||
    typeof v['createdAt'] !== 'string' ||
    typeof v['actorName'] !== 'string' ||
    !Array.isArray(v['revisions']) ||
    !v['revisions'].length ||
    !Array.isArray(v['pauses'])
  )
    return false;
  const ids = new Set<number>();
  let previous = '';
  return (
    v['revisions'].every((r) => {
      if (
        !object(r) ||
        !identifier(r['id']) ||
        ids.has(r['id']) ||
        !validMonth(r['effectiveFrom']) ||
        r['effectiveFrom'] <= previous ||
        !validTerms(r['terms'])
      )
        return false;
      ids.add(r['id']);
      previous = r['effectiveFrom'];
      return true;
    }) &&
    v['pauses'].every(
      (p) =>
        object(p) &&
        validDate(p['pausedOn']) &&
        (p['resumedOn'] === null || (validDate(p['resumedOn']) && p['resumedOn'] >= p['pausedOn'])),
    )
  );
};
export const validPreview = (v: unknown): v is RecurringPreview => {
  if (!object(v) || !object(v['suggestion'])) return false;
  const s = v['suggestion'];
  return (
    identifier(s['templateId']) &&
    validVersion(s['templateVersion']) &&
    identifier(s['revisionId']) &&
    validMonth(s['periodStart']) &&
    validDate(s['periodEnd']) &&
    validDate(s['dueDate']) &&
    validTerms(s['terms']) &&
    ['DUE', 'OVERDUE', 'UPCOMING', 'PAUSED'].includes(String(s['status'])) &&
    ['AVAILABLE', 'SKIPPED', 'ADOPTED'].includes(String(v['state'])) &&
    validVersion(v['occurrenceVersion']) &&
    (v['state'] === 'AVAILABLE' || v['occurrenceVersion'] > 0) &&
    (v['state'] === 'ADOPTED' ? identifier(v['expenseId']) : v['expenseId'] === null) &&
    nullableText(v['reason']) &&
    typeof v['actionable'] === 'boolean' &&
    (!v['actionable'] ||
      (v['state'] === 'AVAILABLE' && ['DUE', 'OVERDUE'].includes(String(s['status']))))
  );
};
export const validTemplateReceipt = (v: unknown): v is TemplateReceipt =>
  object(v) && identifier(v['templateId']) && validVersion(v['version']);
export const validPeriodReceipt = (v: unknown): v is PeriodReceipt =>
  object(v) &&
  identifier(v['templateId']) &&
  validVersion(v['templateVersion']) &&
  validMonth(v['periodStart']) &&
  identifier(v['occurrenceVersion']) &&
  ['ADOPTED', 'SKIPPED', 'AVAILABLE'].includes(String(v['state'])) &&
  (v['state'] === 'ADOPTED' ? identifier(v['expenseId']) : v['expenseId'] === null);
export const validRecurringEvent = (v: unknown): v is RecurringEvent =>
  object(v) &&
  identifier(v['id']) &&
  typeof v['action'] === 'string' &&
  nullableText(v['reason']) &&
  nullableText(v['beforeState']) &&
  typeof v['afterState'] === 'string' &&
  typeof v['actorName'] === 'string' &&
  typeof v['recordedAt'] === 'string';
@Injectable({ providedIn: 'root' })
export class RecurringApi {
  private readonly http = inject(HttpClient);
  list(page: number, q: string, state: string) {
    return this.http
      .get<unknown>(recurringBase, { params: { page, size: 20, q, state } })
      .pipe(
        map((r) =>
          dataOf<PageResponse<RecurringTemplate>>(r, (v): v is PageResponse<RecurringTemplate> =>
            pageOf(v, page, 20, validTemplate),
          ),
        ),
      );
  }
  read(id: number) {
    return this.http
      .get<unknown>(`${recurringBase}/${id}`)
      .pipe(map((r) => dataOf(r, (v): v is RecurringTemplate => validTemplate(v) && v.id === id)));
  }
  preview(id: number, period: string) {
    return this.http
      .get<unknown>(`${recurringBase}/${id}/periods/${period}`)
      .pipe(
        map((r) =>
          dataOf(
            r,
            (v): v is RecurringPreview =>
              validPreview(v) &&
              v.suggestion.templateId === id &&
              v.suggestion.periodStart === period,
          ),
        ),
      );
  }
  periods(
    id: number,
    from: string,
    to: string,
    includeFuture: boolean,
    includePaused: boolean,
    includeDecided: boolean,
  ) {
    return this.http
      .get<unknown>(`${recurringBase}/${id}/periods`, {
        params: { from, to, includeFuture, includePaused, includeDecided },
      })
      .pipe(
        map((r) =>
          dataOf<RecurringPreview[]>(r, (v): v is RecurringPreview[] => {
            const seen = new Set<string>();
            return (
              Array.isArray(v) &&
              v.every((p) => {
                if (
                  !validPreview(p) ||
                  p.suggestion.templateId !== id ||
                  seen.has(p.suggestion.periodStart)
                )
                  return false;
                seen.add(p.suggestion.periodStart);
                return true;
              })
            );
          }),
        ),
      );
  }
  events(id: number, page: number, period: string | null = null) {
    return this.http
      .get<unknown>(`${recurringBase}/${id}${period ? '/periods/' + period : ''}/events`, {
        params: { page, size: 20 },
      })
      .pipe(
        map((r) =>
          dataOf<PageResponse<RecurringEvent>>(r, (v): v is PageResponse<RecurringEvent> =>
            pageOf(v, page, 20, validRecurringEvent),
          ),
        ),
      );
  }
}
