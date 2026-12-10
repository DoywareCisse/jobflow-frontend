import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CustomerList } from './customer-list';
import { AuthService } from '../../../../core/auth/auth.service';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../../../core/auth/testing/auth.fixtures';
import { createCustomerPage, TEST_CUSTOMER } from '../../testing/customer.fixtures';

describe('CustomerList', () => {
  let fixture: ComponentFixture<CustomerList>;
  let http: HttpTestingController;
  const user = signal<CurrentUser | null>(null);
  let version = 1;
  const auth = {
    currentUser: user.asReadonly(), role: computed(() => user()?.role ?? null),
    isAuthenticated: computed(() => user() !== null), getSessionVersion: () => version
  };
  beforeEach(() => {
    version = 1; user.set({ ...TEST_CURRENT_USER });
    TestBed.configureTestingModule({ imports: [CustomerList], providers: [
      provideHttpClient(), provideHttpClientTesting(), { provide: AuthService, useValue: auth }
    ] });
    http = TestBed.inject(HttpTestingController); fixture = TestBed.createComponent(CustomerList);
  });
  afterEach(() => { try { http.verify(); } finally { TestBed.resetTestingModule(); } });
  function root(): HTMLElement { return fixture.nativeElement; }
  function render(): void { fixture.detectChanges(); TestBed.tick(); fixture.detectChanges(); }
  function request() { return http.expectOne('/api/customers?page=0&size=20'); }

  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE'])('should read the first customer page once for %s', role => {
    user.set({ ...TEST_CURRENT_USER, role }); render();
    request().flush({ data: createCustomerPage([TEST_CUSTOMER]) }); render();
    expect(root().querySelector('tbody')!.textContent).toContain('Awa Fall');
    expect(root().querySelector('tbody')!.textContent).toContain(TEST_CUSTOMER.phone);
    expect(root().querySelector('tbody')!.textContent).toContain(TEST_CUSTOMER.email);
    expect(root().querySelector('tbody')!.textContent).toContain(TEST_CUSTOMER.address);
    expect(Array.from(root().querySelectorAll('th'), th => th.textContent)).toEqual(['ID', 'Name', 'Telefon', 'E-Mail', 'Adresse']);
    expect(root().querySelector('form')).toBeNull();
    expect(root().querySelector('a')).toBeNull();
    http.expectNone(req => req.url === '/api/customers');
  });
  it.each<UserRole | null>(['ACCOUNTING', 'CUSTOMER', null])('should deny the list and handler without requests for %s', role => {
    user.set(role === null ? null : { ...TEST_CURRENT_USER, role }); render();
    fixture.componentInstance.loadCustomers();
    http.expectNone(() => true);
    expect(root().querySelector('[role="alert"]')!.textContent).toContain('Keine Berechtigung');
    expect(root().querySelector('.refresh-button')).toBeNull();
  });
  it('should show loading and prevent duplicate refresh requests', () => {
    render(); const pending = request();
    expect(root().getAttribute('aria-busy')).toBeNull();
    expect(root().querySelector('section')!.getAttribute('aria-busy')).toBe('true');
    expect(root().querySelector('[role="status"]')!.textContent).toContain('werden geladen');
    expect(root().querySelector<HTMLButtonElement>('.refresh-button')!.disabled).toBe(true);
    fixture.componentInstance.loadCustomers(); http.expectNone(() => true);
    pending.flush({ data: createCustomerPage([]) }); render();
  });
  it('should show placeholders and accurately disclose the first page and total count', () => {
    render(); request().flush({ data: createCustomerPage([{ ...TEST_CUSTOMER, email: null, address: null }], 45) }); render();
    expect(root().querySelector('tbody')!.textContent!.match(/—/g)?.length).toBe(2);
    expect(root().querySelector('.customer-count')!.textContent).toContain('45');
    expect(root().querySelector('footer')!.textContent).toContain('1 von 45 Kunden');
    expect(root().querySelector('footer')!.textContent).toContain('maximal 20');
  });
  it('should display an empty state without a table', () => {
    render(); request().flush({ data: createCustomerPage([]) }); render();
    expect(root().querySelector('.empty-state')!.textContent).toContain('Keine Kunden vorhanden');
    expect(root().querySelector('table')).toBeNull();
  });
  it.each([
    [0, 'Keine Verbindung'], [401, 'Sitzung ist abgelaufen'], [403, 'Keine Berechtigung'],
    [404, 'Kunden konnten nicht geladen werden'], [500, 'Kunden konnten nicht geladen werden']
  ] as const)('should display an error for HTTP %s without automatic retry', (status, message) => {
    render(); const pending = request();
    if (status === 0) pending.error(new ProgressEvent('error'));
    else pending.flush({}, { status, statusText: 'Error' });
    render();
    expect(root().querySelector('[role="alert"]')!.textContent).toContain(message);
    expect(root().querySelector('table')).toBeNull();
    http.expectNone(() => true);
  });
  it('should recover through the retry button and refresh loaded data', () => {
    render(); request().flush({}, { status: 500, statusText: 'Error' }); render();
    root().querySelector<HTMLButtonElement>('.retry-button')!.click(); render();
    request().flush({ data: createCustomerPage([TEST_CUSTOMER]) }); render();
    expect(root().querySelector('.error-state')).toBeNull();
    root().querySelector<HTMLButtonElement>('.refresh-button')!.click(); render();
    expect(root().querySelector('table')).toBeNull();
    request().flush({ data: createCustomerPage([{ ...TEST_CUSTOMER, firstName: 'Updated' }]) }); render();
    expect(root().querySelector('tbody')!.textContent).toContain('Updated Fall');
  });
  it('should cancel the request on destroy', () => {
    render(); const pending = request(); fixture.destroy(); expect(pending.cancelled).toBe(true);
  });
  it('should hide loaded data immediately when identity changes and reload for the new session', () => {
    render(); request().flush({ data: createCustomerPage([TEST_CUSTOMER]) }); render();
    version++; user.set({ ...TEST_CURRENT_USER, accountId: 99 });
    expect(fixture.componentInstance.customers()).toEqual([]);
    render(); request().flush({ data: createCustomerPage([]) }); render();
    expect(root().querySelector('.empty-state')).not.toBeNull();
  });
  it('should hide data and cancel requests when permission is lost', () => {
    render(); const pending = request();
    user.set({ ...TEST_CURRENT_USER, role: 'ACCOUNTING' });
    expect(fixture.componentInstance.page()).toBeNull();
    render(); expect(pending.cancelled).toBe(true);
    http.expectNone(() => true);
  });
  it.each([false, true])('should discard a stale response before cancellation runs (error: %s)', error => {
    render(); const old = request(); version++; user.set({ ...TEST_CURRENT_USER, accountId: 99 });
    if (error) old.flush({}, { status: 500, statusText: 'Error' });
    else old.flush({ data: createCustomerPage([TEST_CUSTOMER]) });
    expect(fixture.componentInstance.page()).toBeNull();
    expect(fixture.componentInstance.errorMessage()).toBeNull();
    render(); request().flush({ data: createCustomerPage([]) }); render();
  });
  it('should hide loaded customers immediately after logout', () => {
    render(); request().flush({ data: createCustomerPage([TEST_CUSTOMER]) }); render();
    version++; user.set(null);
    expect(fixture.componentInstance.customers()).toEqual([]);
    render(); expect(root().querySelector('table')).toBeNull();
    http.expectNone(() => true);
  });
});
