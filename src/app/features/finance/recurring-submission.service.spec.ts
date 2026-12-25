import { TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { CurrentUser } from '../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../core/auth/testing/auth.fixtures';
import { RecurringSubmissionService } from './recurring-submission.service';
import { ExpenseSubmissionService } from './expense-submission.service';
import { FinanceCommandLock } from './finance-command-lock';
import {
  templateFixture,
  previewFixture,
  pageFixture,
  eventFixture,
  termsFixture,
  occurrenceSnapshot,
  adoptedExpenseFixture,
} from './testing/recurring.fixtures';
const base = '/api/finance/recurring-costs';
describe('RecurringSubmissionService', () => {
  let service: RecurringSubmissionService, http: HttpTestingController;
  const user = signal<CurrentUser | null>(null);
  let version = 1;
  const auth = {
    currentUser: user,
    role: computed(() => user()?.role ?? null),
    isAuthenticated: computed(() => !!user()),
    getSessionVersion: () => version,
  };
  beforeEach(() => {
    version = 1;
    user.set({ ...TEST_CURRENT_USER, role: 'ADMIN' });
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
      ],
    });
    service = TestBed.inject(RecurringSubmissionService);
    http = TestBed.inject(HttpTestingController);
    TestBed.tick();
  });
  afterEach(() => {
    try {
      http.verify();
    } finally {
      TestBed.resetTestingModule();
    }
  });
  const create = () => ({ interval: 'MONTHLY', startMonth: '2020-01', terms: { ...termsFixture } });
  const adoption = () => ({
    expectedVersion: 0,
    expectedOccurrenceVersion: 0,
    expectedRevisionId: 10,
    amount: 1000,
    documentDate: '2020-01-06',
    dueDate: '2020-01-05',
    reference: null,
    reason: null,
  });
  const decision = () => ({
    expectedVersion: 0,
    expectedOccurrenceVersion: 0,
    expectedRevisionId: 10,
    reason: 'Synthetic skip',
  });
  function verifyCreate() {
    http.expectOne(base + '/1').flush({ status: true, data: templateFixture() });
    http
      .expectOne(base + '/1/events?page=0&size=20')
      .flush({ status: true, data: pageFixture([eventFixture('CREATED', templateFixture())]) });
  }
  function verifyPeriod(state: 'ADOPTED' | 'SKIPPED', reason: string | null) {
    http.expectOne(base + '/1').flush({ status: true, data: templateFixture(1) });
    http.expectOne(base + '/1/periods/2020-01/events?page=0&size=20').flush({
      status: true,
      data: pageFixture([eventFixture(state, occurrenceSnapshot(state), reason)]),
    });
    http
      .expectOne(base + '/1/periods/2020-01')
      .flush({ status: true, data: previewFixture(1, 1, state) });
  }
  it('freezes create body and key and deliberately replays once after transport uncertainty', () => {
    const body = create();
    expect(service.start('CREATE', null, null, body)).toBe(true);
    const first = http.expectOne(base),
      key = first.request.headers.get('Idempotency-Key');
    body.terms.amount = 2000;
    first.error(new ProgressEvent('error'));
    expect(service.state().phase).toBe('uncertain');
    expect(service.start('CREATE', null, null, create())).toBe(false);
    service.replay();
    const replay = http.expectOne(base);
    expect(replay.request.headers.get('Idempotency-Key')).toBe(key);
    expect(JSON.parse(replay.request.body).terms.amount).toBe(1000);
    replay.flush({ status: true, data: { templateId: 1, version: 0 } });
    verifyCreate();
    expect(service.state().phase).toBe('verified');
    expect(TestBed.inject(FinanceCommandLock).current()).toBeNull();
    service.acknowledge();
    expect(service.state().phase).toBe('idle');
  });
  it('verifies an adoption against its period audit and immutable expense creation', () => {
    expect(service.start('ADOPT', 1, '2020-01', adoption(), previewFixture())).toBe(true);
    http.expectOne(base + '/1/periods/2020-01/adopt').flush({
      status: true,
      data: {
        templateId: 1,
        templateVersion: 1,
        periodStart: '2020-01',
        occurrenceVersion: 1,
        state: 'ADOPTED',
        expenseId: 4,
      },
    });
    verifyPeriod('ADOPTED', null);
    http
      .expectOne('/api/finance/expenses/4')
      .flush({ status: true, data: adoptedExpenseFixture() });
    http.expectOne('/api/finance/expenses/4/events?page=0&size=20').flush({
      status: true,
      data: pageFixture([eventFixture('CREATED_FROM_RECURRING', adoptedExpenseFixture())]),
    });
    const s = service.state();
    expect(s.phase === 'verified' && s.expense?.id).toBe(4);
    http.expectNone((r) => r.url.includes('/payments'));
  });
  it('verifies skipping without reading or writing any expense', () => {
    service.start('SKIP', 1, '2020-01', decision(), previewFixture());
    http.expectOne(base + '/1/periods/2020-01/skip').flush({
      status: true,
      data: {
        templateId: 1,
        templateVersion: 1,
        periodStart: '2020-01',
        occurrenceVersion: 1,
        state: 'SKIPPED',
        expenseId: null,
      },
    });
    verifyPeriod('SKIPPED', 'Synthetic skip');
    expect(service.state().phase).toBe('verified');
    http.expectNone((r) => r.url.startsWith('/api/finance/expenses'));
  });
  it('verifies a restored period from its immutable decision event without creating an expense', () => {
    const body = {
      expectedVersion: 1,
      expectedOccurrenceVersion: 1,
      expectedRevisionId: 10,
      reason: 'Supplier bill arrived',
    };
    service.start('RESTORE', 1, '2020-01', body, previewFixture(1, 1, 'SKIPPED'));
    http.expectOne(base + '/1/periods/2020-01/restore').flush({
      status: true,
      data: {
        templateId: 1,
        templateVersion: 2,
        periodStart: '2020-01',
        occurrenceVersion: 2,
        state: 'AVAILABLE',
        expenseId: null,
      },
    });
    http.expectOne(base + '/1').flush({ status: true, data: templateFixture(2) });
    http.expectOne(base + '/1/periods/2020-01/events?page=0&size=20').flush({
      status: true,
      data: pageFixture([
        eventFixture('RESTORED', occurrenceSnapshot('AVAILABLE', 2), 'Supplier bill arrived'),
      ]),
    });
    http.expectOne(base + '/1/periods/2020-01').flush({ status: true, data: previewFixture(2, 2) });
    expect(service.state().phase).toBe('verified');
    http.expectNone((r) => r.url.startsWith('/api/finance/expenses'));
  });
  it('keeps a mismatched receipt uncertain and retains the pending finance lock', () => {
    service.start('ADOPT', 1, '2020-01', adoption(), previewFixture());
    http.expectOne(base + '/1/periods/2020-01/adopt').flush({
      status: true,
      data: {
        templateId: 2,
        templateVersion: 1,
        periodStart: '2020-01',
        occurrenceVersion: 1,
        state: 'ADOPTED',
        expenseId: 4,
      },
    });
    expect(service.state().phase).toBe('uncertain');
    service.acknowledge();
    expect(TestBed.inject(FinanceCommandLock).current()?.area).toBe('recurring');
    http.expectNone(() => true);
  });
  it('does not accept a period audit that refers to another revision', () => {
    service.start('SKIP', 1, '2020-01', decision(), previewFixture());
    http.expectOne(base + '/1/periods/2020-01/skip').flush({
      status: true,
      data: {
        templateId: 1,
        templateVersion: 1,
        periodStart: '2020-01',
        occurrenceVersion: 1,
        state: 'SKIPPED',
        expenseId: null,
      },
    });
    http.expectOne(base + '/1').flush({ status: true, data: templateFixture(1) });
    http.expectOne(base + '/1/periods/2020-01/events?page=0&size=20').flush({
      status: true,
      data: pageFixture([
        eventFixture(
          'SKIPPED',
          { ...occurrenceSnapshot('SKIPPED'), revisionId: 99 },
          'Synthetic skip',
        ),
      ]),
    });
    expect(service.state().phase).toBe('uncertain');
    service.replay();
    http.expectNone(() => true);
  });
  it('rejects an unrelated expense creation despite a valid adoption receipt', () => {
    service.start('ADOPT', 1, '2020-01', adoption(), previewFixture());
    http.expectOne(base + '/1/periods/2020-01/adopt').flush({
      status: true,
      data: {
        templateId: 1,
        templateVersion: 1,
        periodStart: '2020-01',
        occurrenceVersion: 1,
        state: 'ADOPTED',
        expenseId: 4,
      },
    });
    verifyPeriod('ADOPTED', null);
    http
      .expectOne('/api/finance/expenses/4')
      .flush({ status: true, data: adoptedExpenseFixture() });
    http.expectOne('/api/finance/expenses/4/events?page=0&size=20').flush({
      status: true,
      data: pageFixture([
        eventFixture('CREATED_FROM_RECURRING', { ...adoptedExpenseFixture(), amountDue: 500 }),
      ]),
    });
    expect(service.state().phase).toBe('uncertain');
    http.expectNone(() => true);
  });
  it('retries only reads after a confirmed write whose verification failed', () => {
    service.start('CREATE', null, null, create());
    http.expectOne(base).flush({ status: true, data: { templateId: 1, version: 0 } });
    http.expectOne(base + '/1').error(new ProgressEvent('error'));
    expect(service.state().phase).toBe('uncertain');
    service.replay();
    http.expectNone(() => true);
    service.refresh();
    verifyCreate();
    expect(service.state().phase).toBe('verified');
  });
  it('requires a current read before closing a stale rejection and never retries automatically', () => {
    service.start('SKIP', 1, '2020-01', decision(), previewFixture());
    http
      .expectOne(base + '/1/periods/2020-01/skip')
      .flush({ message: 'Occurrence changed' }, { status: 409, statusText: 'Conflict' });
    expect(service.state().phase).toBe('rejected');
    service.acknowledge();
    expect(service.state().phase).toBe('rejected');
    service.refresh();
    http.expectOne(base + '/1').flush({ status: true, data: templateFixture(2) });
    http.expectOne(base + '/1/periods/2020-01').flush({ status: true, data: previewFixture(2) });
    const s = service.state();
    expect(s.phase === 'verified' && s.recorded).toBe(false);
    service.acknowledge();
    expect(service.state().phase).toBe('idle');
  });
  it('does not turn a transport-uncertain command into a safely rejected command after replay conflict', () => {
    service.start('CREATE', null, null, create());
    http.expectOne(base).error(new ProgressEvent('error'));
    service.replay();
    http.expectOne(base).flush({ message: 'Conflict' }, { status: 409, statusText: 'Conflict' });
    expect(service.state().phase).toBe('uncertain');
    service.acknowledge();
    expect(service.state().phase).toBe('uncertain');
  });
  it('blocks expense writes while a recurring result is unknown', () => {
    service.start('CREATE', null, null, create());
    http.expectOne(base).error(new ProgressEvent('error'));
    expect(
      TestBed.inject(ExpenseSubmissionService).start('POST', '/api/finance/expenses', {}, null),
    ).toBe(false);
    http.expectNone(() => true);
  });
  it('blocks recurring writes while an expense result is unknown', () => {
    TestBed.inject(ExpenseSubmissionService).start('POST', '/api/finance/expenses', {}, null);
    http.expectOne('/api/finance/expenses').error(new ProgressEvent('error'));
    expect(service.start('CREATE', null, null, create())).toBe(false);
    http.expectNone(() => true);
  });
  it('cancels pending verification on logout and does not expose the previous command', () => {
    service.start('CREATE', null, null, create());
    http.expectOne(base).flush({ status: true, data: { templateId: 1, version: 0 } });
    const pending = http.expectOne(base + '/1');
    version++;
    user.set(null);
    expect(service.state().phase).toBe('idle');
    TestBed.tick();
    expect(pending.cancelled).toBe(true);
    expect(TestBed.inject(FinanceCommandLock).current()).toBeNull();
  });
  it('prevents reload when a result is unknown', () => {
    service.start('CREATE', null, null, create());
    http.expectOne(base).error(new ProgressEvent('error'));
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });
  it('lets a definitively rejected creation close without a target id', () => {
    service.start('CREATE', null, null, create());
    http
      .expectOne(base)
      .flush({ message: 'Invalid template' }, { status: 400, statusText: 'Bad Request' });
    service.acknowledge();
    expect(service.state().phase).toBe('idle');
    expect(TestBed.inject(FinanceCommandLock).current()).toBeNull();
  });
  it('finds the immutable decision on a later audit page without resending the command', () => {
    service.start('SKIP', 1, '2020-01', decision(), previewFixture());
    http
      .expectOne(base + '/1/periods/2020-01/skip')
      .flush({
        status: true,
        data: {
          templateId: 1,
          templateVersion: 1,
          periodStart: '2020-01',
          occurrenceVersion: 1,
          state: 'SKIPPED',
          expenseId: null,
        },
      });
    http.expectOne(base + '/1').flush({ status: true, data: templateFixture(1) });
    const unrelated = Array.from({ length: 20 }, (_, i) => ({
      ...eventFixture('SKIPPED', {}),
      id: i + 1,
    }));
    http
      .expectOne(base + '/1/periods/2020-01/events?page=0&size=20')
      .flush({
        status: true,
        data: { ...pageFixture(unrelated), totalElements: 21, totalPages: 2, last: false },
      });
    const matching = {
      ...eventFixture('SKIPPED', occurrenceSnapshot('SKIPPED'), 'Synthetic skip'),
      id: 21,
    };
    http
      .expectOne(base + '/1/periods/2020-01/events?page=1&size=20')
      .flush({
        status: true,
        data: {
          ...pageFixture([matching]),
          number: 1,
          totalElements: 21,
          totalPages: 2,
          first: false,
        },
      });
    http
      .expectOne(base + '/1/periods/2020-01')
      .flush({ status: true, data: previewFixture(1, 1, 'SKIPPED') });
    expect(service.state().phase).toBe('verified');
    http.expectNone((r) => r.method !== 'GET');
  });
  it('stops after exactly101 audit pages and keeps the unresolved command locked', () => {
    service.start('SKIP', 1, '2020-01', decision(), previewFixture());
    http
      .expectOne(base + '/1/periods/2020-01/skip')
      .flush({
        status: true,
        data: {
          templateId: 1,
          templateVersion: 1,
          periodStart: '2020-01',
          occurrenceVersion: 1,
          state: 'SKIPPED',
          expenseId: null,
        },
      });
    http.expectOne(base + '/1').flush({ status: true, data: templateFixture(1) });
    for (let page = 0; page <= 100; page++) {
      const content = Array.from({ length: 20 }, (_, i) => ({
        ...eventFixture('SKIPPED', {}),
        id: page * 20 + i + 1,
      }));
      http
        .expectOne(base + '/1/periods/2020-01/events?page=' + page + '&size=20')
        .flush({
          status: true,
          data: {
            content,
            number: page,
            size: 20,
            totalElements: 2040,
            totalPages: 102,
            numberOfElements: 20,
            first: page === 0,
            last: false,
            empty: false,
          },
        });
    }
    expect(service.state().phase).toBe('uncertain');
    expect(TestBed.inject(FinanceCommandLock).current()?.area).toBe('recurring');
    service.acknowledge();
    service.replay();
    expect(service.state().phase).toBe('uncertain');
    http.expectNone(() => true);
  });
  it('denies direct service writes from non-admin users', () => {
    user.set({ ...TEST_CURRENT_USER, role: 'MANAGER' });
    expect(service.start('CREATE', null, null, create())).toBe(false);
    http.expectNone(() => true);
  });
});
