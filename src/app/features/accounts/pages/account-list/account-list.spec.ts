import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { computed, signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountList } from './account-list';
import { AuthService } from '../../../../core/auth/auth.service';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../../../core/auth/testing/auth.fixtures';
import { createAccountPage, TEST_ACCOUNT } from '../../testing/account.fixtures';

describe('AccountList', () => {
  let fixture: ComponentFixture<AccountList>;
  let http: HttpTestingController;
  const user = signal<CurrentUser | null>(null);
  let version = 1;
  const auth = {
    currentUser: user.asReadonly(), role: computed(() => user()?.role ?? null),
    isAuthenticated: computed(() => user() !== null), getSessionVersion: () => version
  };
  beforeEach(() => {
    version = 1; user.set({ ...TEST_CURRENT_USER });
    TestBed.configureTestingModule({ imports: [AccountList], providers: [
      provideRouter([]), provideHttpClient(), provideHttpClientTesting(), { provide: AuthService, useValue: auth }
    ] });
    http = TestBed.inject(HttpTestingController); fixture = TestBed.createComponent(AccountList);
  });
  afterEach(() => { try { http.verify(); } finally { TestBed.resetTestingModule(); } });
  function root(): HTMLElement { return fixture.nativeElement; }
  function render(): void { fixture.detectChanges(); TestBed.tick(); fixture.detectChanges(); }
  function request() { return http.expectOne('/api/accounts/employees?page=0&size=20'); }

  it.each<UserRole>(['ADMIN'])('should read the first account page once for %s', role => {
    user.set({ ...TEST_CURRENT_USER, role }); render();
    request().flush({ data: createAccountPage([TEST_ACCOUNT]) }); render();
    expect(root().querySelector('tbody')!.textContent).toContain('Awa Fall');
    expect(root().querySelector('tbody')!.textContent).toContain(TEST_ACCOUNT.loginPhone);
    expect(root().querySelector('tbody')!.textContent).toContain('Mitarbeiter');
    expect(root().querySelector('tbody')!.textContent).toContain('Aktiv');
    expect(Array.from(root().querySelectorAll('th'), th => th.textContent)).toEqual(['ID', 'Mitarbeiter', 'Rolle', 'Zugang', 'Aktionen']);
    expect(Array.from(root().querySelectorAll('th'), th => th.getAttribute('aria-label'))).toEqual([
      'Konto-ID', 'Mitarbeiter und Login-Telefon', 'Rolle', 'Kontostatus und Login möglich', 'Aktionen']);
    expect(root().querySelector('form')).toBeNull();
    expect(root().querySelector('.account-rights')?.getAttribute('href')).toBe('/accounts/'+TEST_ACCOUNT.id+'/permissions');
    expect(root().querySelector('.change-status')?.textContent).toBe('Status ändern');
    expect(root().querySelector('.create-account-link')!.getAttribute('href')).toBe('/accounts/create');
    http.expectNone(req => req.url === '/api/accounts/employees');
  });
  it.each<UserRole | null>(['MANAGER', 'EMPLOYEE', 'ACCOUNTING', 'CUSTOMER', null])('should deny the list and handler without requests for %s', role => {
    user.set(role === null ? null : { ...TEST_CURRENT_USER, role }); render();
    fixture.componentInstance.loadAccounts();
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
    fixture.componentInstance.loadAccounts(); http.expectNone(() => true);
    pending.flush({ data: createAccountPage([]) }); render();
  });
  it('should show placeholders and accurately disclose the first page and total count', () => {
    render(); request().flush({ data: createAccountPage([{ ...TEST_ACCOUNT, employeeId: null, employeeFirstName: null, employeeLastName: null, employmentStatus: null }], 45) }); render();
    expect(root().querySelector('tbody')!.textContent!.match(/—/g)?.length).toBe(2);
    expect(root().querySelector('.account-count')!.textContent).toContain('45');
    expect(root().querySelector('footer')!.textContent).toContain('1 von 45 Konten');
    expect(root().querySelector('footer')!.textContent).toContain('Seite 1 von 3');
  });
  it('should display an empty state without a table', () => {
    render(); request().flush({ data: createAccountPage([]) }); render();
    expect(root().querySelector('.empty-state')!.textContent).toContain('Keine internen Konten vorhanden');
    expect(root().querySelector('table')).toBeNull();
  });
  it.each([
    [0, 'Keine Verbindung'], [401, 'Sitzung ist abgelaufen'], [403, 'Keine Berechtigung'],
    [404, 'Konten konnten nicht geladen werden'], [500, 'Konten konnten nicht geladen werden']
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
    request().flush({ data: createAccountPage([TEST_ACCOUNT]) }); render();
    expect(root().querySelector('.error-state')).toBeNull();
    root().querySelector<HTMLButtonElement>('.refresh-button')!.click(); render();
    expect(root().querySelector('table')).toBeNull();
    request().flush({ data: createAccountPage([{ ...TEST_ACCOUNT, employeeFirstName: 'Updated' }]) }); render();
    expect(root().querySelector('tbody')!.textContent).toContain('Updated Fall');
  });
  it('should cancel the request on destroy', () => {
    render(); const pending = request(); fixture.destroy(); expect(pending.cancelled).toBe(true);
  });
  it('should hide loaded data immediately when identity changes and reload for the new session', () => {
    render(); request().flush({ data: createAccountPage([TEST_ACCOUNT]) }); render();
    version++; user.set({ ...TEST_CURRENT_USER, accountId: 99 });
    expect(fixture.componentInstance.accounts()).toEqual([]);
    render(); request().flush({ data: createAccountPage([]) }); render();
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
    else old.flush({ data: createAccountPage([TEST_ACCOUNT]) });
    expect(fixture.componentInstance.page()).toBeNull();
    expect(fixture.componentInstance.errorMessage()).toBeNull();
    render(); request().flush({ data: createAccountPage([]) }); render();
  });
  it('should hide loaded accounts immediately after logout', () => {
    render(); request().flush({ data: createAccountPage([TEST_ACCOUNT]) }); render();
    version++; user.set(null);
    expect(fixture.componentInstance.accounts()).toEqual([]);
    render(); expect(root().querySelector('table')).toBeNull();
    http.expectNone(() => true);
  });

  it.each([['ACTIVE','Aktiv'], ['PENDING','Ausstehend'], ['BLOCKED','Gesperrt'], ['DISABLED','Deaktiviert']] as const)('should display account status %s separately from login eligibility', (accountStatus,label) => {
    render(); request().flush({ data: createAccountPage([{
      ...TEST_ACCOUNT, accountStatus, employmentStatus: 'INACTIVE', loginEnabled: false
    }]) }); render();
    const cells = root().querySelectorAll('tbody td');
    expect(cells[0].textContent).toBe('101');
    expect(cells[1].getAttribute('title')).toBe('Mitarbeiter-ID: 81');
    expect(root().querySelector('.account-status')?.textContent).toBe(label);
    expect(root().querySelector('.employment-info')?.textContent).toContain('Inaktiv');
    expect(root().querySelector('.login-eligibility')?.textContent).toBe('Login möglich: Nein');
  });
  it.each([true, false])('should display owner archive state %s without hiding the account', employeeArchived => {
    render(); request().flush({ data: createAccountPage([{
      ...TEST_ACCOUNT, employeeArchived, loginEnabled: !employeeArchived
    }]) }); render();
    expect(root().querySelector('.archived-owner')?.textContent??null).toBe(employeeArchived ? 'Archiviert' : null);
    expect(root().querySelector('.login-eligibility')?.textContent).toBe(employeeArchived ? 'Login möglich: Nein' : 'Login möglich: Ja');
  });

  it('should reject invalid paging actions without requests or navigation', () => {
    render(); request().flush({ data: createAccountPage([TEST_ACCOUNT]) }); render();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
    for (const page of [-1, 0, 1, 0.5, NaN, Infinity]) fixture.componentInstance.changePage(page);
    for (const size of ['0', '1', '101', '5.5', 'invalid', '20']) fixture.componentInstance.changePageSize(size);
    expect(navigate).not.toHaveBeenCalled(); http.expectNone(() => true);
    expect(root().querySelector<HTMLButtonElement>('.previous-page')!.disabled).toBe(true);
    expect(root().querySelector<HTMLButtonElement>('.next-page')!.disabled).toBe(true);
  });
  it('should recover a rejected navigation on the last applied query', async () => {
    render(); request().flush({ data: createAccountPage([TEST_ACCOUNT]) }); render();
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValueOnce(false);
    fixture.componentInstance.changePageSize('5'); await Promise.resolve(); render();
    expect(fixture.componentInstance.errorMessage()).toContain('Navigation');
    expect(fixture.componentInstance.pageSize()).toBe(20); http.expectNone(() => true);
    fixture.componentInstance.loadAccounts(); request().flush({ data: createAccountPage([]) }); render();
    expect(root().querySelector('.empty-state')).not.toBeNull();
  });
});
