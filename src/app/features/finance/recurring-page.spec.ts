import { TestBed, ComponentFixture } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideRouter, ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { RecurringPage, nextRecurringRevision } from './recurring-page';
import { ConfirmationService } from '../../shared/ui/confirmation.service';
import { AuthService } from '../../core/auth/auth.service';
import { TEST_CURRENT_USER } from '../../core/auth/testing/auth.fixtures';
import { CurrentUser, UserRole } from '../../core/auth/auth.models';
import { I18nService } from '../../core/i18n/i18n.service';
import { templateFixture, previewFixture, pageFixture } from './testing/recurring.fixtures';
import { RecurringPreview } from './recurring-api';
const base = '/api/finance/recurring-costs';
describe('RecurringPage', () => {
  let fixture: ComponentFixture<RecurringPage>, http: HttpTestingController;
  const user = signal<CurrentUser | null>(null),
    params = new BehaviorSubject(convertToParamMap({})),
    data = new BehaviorSubject({ create: true });
  const auth = {
    currentUser: user,
    role: computed(() => user()?.role ?? null),
    isAuthenticated: computed(() => !!user()),
    getSessionVersion: () => 1,
  };
  beforeEach(async () => {
    user.set({ ...TEST_CURRENT_USER, role: 'ADMIN' });
    params.next(convertToParamMap({}));
    data.next({ create: true });
    vi.spyOn(ConfirmationService.prototype, 'confirm').mockReturnValue(of(true));
    TestBed.configureTestingModule({
      imports: [RecurringPage],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
        { provide: ActivatedRoute, useValue: { paramMap: params, data } },
      ],
    });
    const i18n = TestBed.inject(I18nService);
    await Promise.all([i18n.loadExpenses(), i18n.loadRecurring()]);
    fixture = TestBed.createComponent(RecurringPage);
    http = TestBed.inject(HttpTestingController);
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });
  afterEach(() => {
    try {
      http.verify({ ignoreCancelled: true });
    } finally {
      vi.restoreAllMocks();
      vi.useRealTimers();
      TestBed.resetTestingModule();
    }
  });
  const render = () => {
    fixture.detectChanges();
    TestBed.tick();
    fixture.detectChanges();
  };
  const root = () => fixture.nativeElement as HTMLElement;
  function categories() {
    render();
    http
      .expectOne('/api/finance/expenses/categories')
      .flush({ status: true, data: [{ id: 1, code: 'RENT' }] });
    render();
  }
  function fill() {
    fixture.componentInstance.templateForm.patchValue({
      categoryId: '1',
      description: 'Synthetic rent',
      amount: '1000',
      startMonth: '2020-01',
    });
  }
  function period(preview: RecurringPreview = previewFixture()) {
    data.next({ create: false });
    params.next(convertToParamMap({ id: '1', period: '2020-01' }));
    render();
    http
      .expectOne('/api/finance/expenses/categories')
      .flush({ status: true, data: [{ id: 1, code: 'RENT' }] });
    http.expectOne(base + '/1').flush({ status: true, data: templateFixture() });
    http.expectOne(base + '/1/periods/2020-01').flush({ status: true, data: preview });
    http
      .expectOne(base + '/1/periods/2020-01/events?page=0&size=20')
      .flush({ status: true, data: pageFixture([]) });
    render();
  }
  function detail() {
    data.next({ create: false });
    params.next(convertToParamMap({ id: '1' }));
    render();
    http
      .expectOne('/api/finance/expenses/categories')
      .flush({ status: true, data: [{ id: 1, code: 'RENT' }] });
    http.expectOne(base + '/1').flush({ status: true, data: templateFixture() });
    render();
    for (const r of http.match((r) => r.url === base + '/1/periods'))
      if (!r.cancelled) r.flush({ status: true, data: [previewFixture()] });
    http
      .expectOne(base + '/1/events?page=0&size=20')
      .flush({ status: true, data: pageFixture([]) });
    render();
  }
  it('creates a template only after deliberate confirmation and never creates an expense', () => {
    categories();
    fill();
    fixture.componentInstance.saveTemplate();
    const post = http.expectOne(base);
    expect(post.request.method).toBe('POST');
    expect(JSON.parse(post.request.body)).toMatchObject({
      interval: 'MONTHLY',
      startMonth: '2020-01',
      terms: { categoryId: 1, amount: 1000, amountMode: 'FIXED' },
    });
    expect(post.request.headers.has('Idempotency-Key')).toBe(true);
    post.error(new ProgressEvent('error'));
    render();
    expect(root().querySelector('.notice.warning')).not.toBeNull();
    http.expectNone((r) => r.url === '/api/finance/expenses');
  });
  it('does not write when confirmation is cancelled', () => {
    categories();
    fill();
    vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(of(false));
    fixture.componentInstance.saveTemplate();
    http.expectNone(() => true);
  });
  it('checks required fixed amount and name before any request', () => {
    categories();
    fixture.componentInstance.templateForm.patchValue({
      categoryId: '1',
      description: ' ',
      amount: '-1',
    });
    fixture.componentInstance.saveTemplate();
    render();
    expect(root().querySelector('[role="alert"]')).not.toBeNull();
    http.expectNone(() => true);
  });
  it('allows a variable template with no estimate and uses day31 for month-end', () => {
    categories();
    fill();
    fixture.componentInstance.templateForm.patchValue({
      amountMode: 'VARIABLE',
      amount: '',
      monthEnd: true,
      dueDay: '5',
    });
    fixture.componentInstance.saveTemplate();
    const post = http.expectOne(base);
    expect(JSON.parse(post.request.body).terms).toMatchObject({
      amountMode: 'VARIABLE',
      amount: null,
      monthEnd: true,
      dueDay: 31,
    });
    post.error(new ProgressEvent('error'));
  });
  it.each<UserRole>(['MANAGER', 'ACCOUNTING', 'EMPLOYEE', 'CUSTOMER'])(
    'does not expose forms or writes to %s',
    (role) => {
      user.set({ ...TEST_CURRENT_USER, role });
      render();
      fixture.componentInstance.saveTemplate();
      fixture.componentInstance.submitPeriod();
      fixture.componentInstance.submitState();
      expect(root().querySelector('form')).toBeNull();
      http.expectNone(() => true);
    },
  );
  it('keeps template input across language changes without saving', () => {
    categories();
    fill();
    fixture.componentInstance.templateForm.markAsDirty();
    TestBed.inject(I18nService).setLanguage('fr');
    render();
    expect(root().querySelector('h1')?.textContent?.trim()).toBe('Créer un modèle');
    expect(fixture.componentInstance.templateForm.controls.description.value).toBe(
      'Synthetic rent',
    );
    expect(fixture.componentInstance.templateForm.controls.amount.value).toBe('1000');
    http.expectNone(() => true);
  });
  it('opens an available period read-only until the user chooses an action', () => {
    period();
    expect(fixture.componentInstance.operation()).toBeNull();
    expect(root().querySelector('.review-card')).toBeNull();
    http.expectNone(() => true);
  });
  it('requires the actual variable bill amount rather than silently adopting its estimate', () => {
    const p = previewFixture();
    p.suggestion.terms = { ...p.suggestion.terms, amountMode: 'VARIABLE', amount: 25000 };
    period(p);
    const c = fixture.componentInstance;
    c.choosePeriod('adopt');
    expect(c.occurrenceForm.controls.amount.value).toBe('');
    c.submitPeriod();
    expect(c.error()).toBe(true);
    http.expectNone(() => true);
    c.occurrenceForm.controls.amount.setValue('28750');
    c.submitPeriod();
    const post = http.expectOne(base + '/1/periods/2020-01/adopt');
    expect(JSON.parse(post.request.body)).toMatchObject({
      expectedVersion: 0,
      expectedOccurrenceVersion: 0,
      expectedRevisionId: 10,
      amount: 28750,
    });
    post.error(new ProgressEvent('error'));
  });
  it('requires a reason for a changed fixed amount and preserves all three preview versions', () => {
    period();
    const c = fixture.componentInstance;
    c.choosePeriod('adopt');
    c.occurrenceForm.controls.amount.setValue('900');
    c.submitPeriod();
    expect(c.error()).toBe(true);
    http.expectNone(() => true);
    c.occurrenceForm.controls.reason.setValue('Supplier discount');
    c.submitPeriod();
    const post = http.expectOne(base + '/1/periods/2020-01/adopt');
    expect(JSON.parse(post.request.body)).toMatchObject({
      expectedVersion: 0,
      expectedOccurrenceVersion: 0,
      expectedRevisionId: 10,
      amount: 900,
      reason: 'Supplier discount',
    });
    post.error(new ProgressEvent('error'));
  });
  it('requires a reason for skipping and sends no expense or payment fields', () => {
    period();
    const c = fixture.componentInstance;
    c.choosePeriod('skip');
    c.submitPeriod();
    http.expectNone(() => true);
    c.occurrenceForm.controls.reason.setValue('No supplier bill');
    c.submitPeriod();
    const post = http.expectOne(base + '/1/periods/2020-01/skip');
    expect(JSON.parse(post.request.body)).toEqual({
      expectedVersion: 0,
      expectedOccurrenceVersion: 0,
      expectedRevisionId: 10,
      reason: 'No supplier bill',
    });
    post.error(new ProgressEvent('error'));
  });
  it('restores a skipped period with current versions and mandatory reason', () => {
    period(previewFixture(2, 1, 'SKIPPED'));
    const c = fixture.componentInstance;
    c.choosePeriod('restore');
    c.submitPeriod();
    http.expectNone(() => true);
    c.occurrenceForm.controls.reason.setValue('Supplier bill arrived');
    c.submitPeriod();
    const post = http.expectOne(base + '/1/periods/2020-01/restore');
    expect(JSON.parse(post.request.body)).toMatchObject({
      expectedVersion: 2,
      expectedOccurrenceVersion: 1,
      expectedRevisionId: 10,
    });
    post.error(new ProgressEvent('error'));
  });
  it.each(['UPCOMING', 'PAUSED'] as const)(
    'does not offer adoption or skipping for %s periods',
    (status) => {
      const p = previewFixture();
      p.suggestion.status = status;
      p.actionable = false;
      period(p);
      const c = fixture.componentInstance;
      c.choosePeriod('adopt');
      c.choosePeriod('skip');
      expect(c.operation()).toBeNull();
      http.expectNone(() => true);
    },
  );
  it('links an adopted period to its existing expense without reopening adoption', () => {
    period(previewFixture(1, 1, 'ADOPTED'));
    const c = fixture.componentInstance;
    c.choosePeriod('adopt');
    expect(c.operation()).toBeNull();
    expect(root().querySelector('a[href="/finance/expenses/4"]')).not.toBeNull();
    http.expectNone(() => true);
  });
  it('keeps the period draft on language changes and performs no automatic write', () => {
    period();
    const c = fixture.componentInstance;
    c.choosePeriod('adopt');
    c.occurrenceForm.patchValue({ amount: '950', reason: 'Synthetic draft' });
    TestBed.inject(I18nService).setLanguage('en');
    render();
    expect(c.occurrenceForm.getRawValue()).toMatchObject({
      amount: '950',
      reason: 'Synthetic draft',
    });
    http.expectNone(() => true);
  });
  it('prevents a write when the user changes during confirmation', () => {
    categories();
    fill();
    const answer = new Subject<boolean>();
    vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(answer);
    fixture.componentInstance.saveTemplate();
    user.set({ ...TEST_CURRENT_USER, role: 'MANAGER' });
    answer.next(true);
    answer.complete();
    http.expectNone(() => true);
  });
  it('edits through a future effective revision with a mandatory reason', () => {
    detail();
    const c = fixture.componentInstance;
    c.beginEdit();
    c.templateForm.controls.amount.setValue('1200');
    c.saveTemplate();
    http.expectNone(() => true);
    c.templateForm.controls.reason.setValue('New supplier rate');
    c.saveTemplate();
    const request = http.expectOne(base + '/1');
    expect(request.request.method).toBe('PUT');
    expect(JSON.parse(request.request.body)).toMatchObject({
      expectedVersion: 0,
      effectiveFrom: nextRecurringRevision(templateFixture()),
      terms: { amount: 1200 },
      reason: 'New supplier rate',
    });
    request.error(new ProgressEvent('error'));
  });
  it('requires a reason before pausing and does not generate periods by itself', () => {
    detail();
    const c = fixture.componentInstance;
    c.chooseState('PAUSE');
    c.submitState();
    http.expectNone(() => true);
    c.reason.setValue('Supplier paused service');
    c.submitState();
    const request = http.expectOne(base + '/1/pause');
    expect(JSON.parse(request.request.body)).toEqual({
      expectedVersion: 0,
      reason: 'Supplier paused service',
    });
    request.error(new ProgressEvent('error'));
  });
  it('searches automatically after a short debounce without submitting a form', () => {
    data.next({ create: false });
    categories();
    http
      .expectOne((r) => r.url === base)
      .flush({ status: true, data: pageFixture([templateFixture()]) });
    render();
    vi.useFakeTimers();
    fixture.componentInstance.query.setValue('  Synthetic  ');
    vi.advanceTimersByTime(300);
    render();
    const request = http.expectOne((r) => r.url === base && r.params.get('q') === 'Synthetic');
    expect(request.request.params.get('page')).toBe('0');
    request.flush({ status: true, data: pageFixture([]) });
    render();
    expect(fixture.componentInstance.list.data()?.totalElements).toBe(0);
    http.expectNone((r) => r.method !== 'GET');
  });
  it('loads the next template page without creating any financial records', () => {
    data.next({ create: false });
    categories();
    const rows = Array.from({ length: 20 }, (_, n) => ({ ...templateFixture(), id: n + 1 }));
    http
      .expectOne((r) => r.url === base)
      .flush({
        status: true,
        data: { ...pageFixture(rows), totalElements: 21, totalPages: 2, last: false },
      });
    render();
    fixture.componentInstance.move('list', 1);
    render();
    const request = http.expectOne((r) => r.url === base && r.params.get('page') === '1');
    request.flush({
      status: true,
      data: {
        ...pageFixture([{ ...templateFixture(), id: 21 }]),
        number: 1,
        totalElements: 21,
        totalPages: 2,
        first: false,
      },
    });
    render();
    expect(fixture.componentInstance.list.data()?.content[0].id).toBe(21);
    http.expectNone((r) => r.method !== 'GET');
  });
  it('hides adoption after a stale rejection reveals an already adopted period', () => {
    period();
    const c = fixture.componentInstance;
    c.choosePeriod('adopt');
    c.submitPeriod();
    http
      .expectOne(base + '/1/periods/2020-01/adopt')
      .flush({ message: 'Occurrence changed' }, { status: 409, statusText: 'Conflict' });
    c.submission.refresh();
    http.expectOne(base + '/1').flush({ status: true, data: templateFixture(2) });
    http
      .expectOne(base + '/1/periods/2020-01')
      .flush({ status: true, data: previewFixture(2, 2, 'ADOPTED') });
    render();
    for (const request of http.match((r) => r.method === 'GET')) {
      if (request.request.url === base + '/1')
        request.flush({ status: true, data: templateFixture(2) });
      else if (request.request.url === base + '/1/periods/2020-01')
        request.flush({ status: true, data: previewFixture(2, 2, 'ADOPTED') });
      else request.flush({ status: true, data: pageFixture([]) });
    }
    render();
    expect(c.operation()).toBeNull();
    expect(root().querySelector('a[href="/finance/expenses/4"]')).not.toBeNull();
    http.expectNone((r) => r.method !== 'GET');
  });
  it('localizes the actual start and optional end month fields without changing the draft', () => {
    categories();
    fill();
    const c = fixture.componentInstance;
    c.templateForm.patchValue({ startMonth: '2026-12', endMonth: '2027-03' });
    render();
    const before = c.templateForm.getRawValue();
    TestBed.inject(I18nService).setLanguage('en');
    render();
    const picks = root().querySelectorAll('app-localized-month-input');
    expect(picks[0].querySelector('select')!.selectedOptions[0].textContent?.trim()).toBe(
      'December',
    );
    expect(picks[1].querySelector('select')!.selectedOptions[0].textContent?.trim()).toBe('March');
    expect(root().querySelector('input[type="month"]')).toBeNull();
    expect(c.templateForm.getRawValue()).toEqual(before);
    http.expectNone(() => true);
  });
  it('does not silently discard a partly entered optional end month when saving', () => {
    categories();
    fill();
    const c = fixture.componentInstance;
    c.templateForm.controls.endMonth.setValue('2027-03');
    render();
    const input = root().querySelectorAll('app-localized-month-input')[1].querySelector('input')!;
    input.value = '20';
    input.dispatchEvent(new Event('input'));
    render();
    c.saveTemplate();
    expect(c.error()).toBe(true);
    http.expectNone(() => true);
  });
  it('uses a future anchored period for the next quarterly revision', () => {
    const t = templateFixture();
    t.interval = 'QUARTERLY';
    t.startMonth = '2020-02';
    t.revisions[0].effectiveFrom = '2020-02';
    const next = nextRecurringRevision(t),
      month = Number(next.slice(0, 4)) * 12 + Number(next.slice(5, 7)) - 1,
      anchor = 2020 * 12 + 1;
    expect((month - anchor) % 3).toBe(0);
    expect(next > new Date().toISOString().slice(0, 7)).toBe(true);
  });
});
