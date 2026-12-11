import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { JobList } from './job-list';
import { AuthService } from '../../../../core/auth/auth.service';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../../../core/auth/testing/auth.fixtures';
import { TEST_JOB, TEST_KG_JOB } from '../../testing/job.fixtures';

describe('JobList', () => {
  let fixture: ComponentFixture<JobList>;
  let http: HttpTestingController;
  const user = signal<CurrentUser | null>(null);
  let version = 1;
  const auth = {
    currentUser: user.asReadonly(), role: computed(() => user()?.role ?? null),
    isAuthenticated: computed(() => user() !== null), getSessionVersion: () => version
  };
  beforeEach(() => {
    version = 1; user.set({ ...TEST_CURRENT_USER });
    TestBed.configureTestingModule({ imports: [JobList], providers: [
      provideHttpClient(), provideHttpClientTesting(), { provide: AuthService, useValue: auth }
    ] });
    http = TestBed.inject(HttpTestingController); fixture = TestBed.createComponent(JobList);
  });
  afterEach(() => { try { http.verify(); } finally { TestBed.resetTestingModule(); } });
  function root(): HTMLElement { return fixture.nativeElement; }
  function render(): void { fixture.detectChanges(); TestBed.tick(); fixture.detectChanges(); }
  function request() { return http.expectOne('/api/jobs'); }

  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE', 'ACCOUNTING'])('should read the entire catalogue once for %s', role => {
    user.set({ ...TEST_CURRENT_USER, role }); render();
    request().flush({ data: [TEST_JOB] }); render();
    expect(root().querySelector('tbody')!.textContent).toContain(TEST_JOB.name);
    expect(root().querySelector('tbody')!.textContent).toContain(TEST_JOB.description);
    expect(root().querySelector('tbody')!.textContent).toContain('500,00 FCFA');
    expect(root().querySelector('tbody')!.textContent).toContain('Stück');
    expect(Array.from(root().querySelectorAll('th'), th => th.textContent)).toEqual(['ID', 'Leistung', 'Beschreibung', 'Einheit', 'Preis']);
    expect(root().querySelector('form')).toBeNull();
    expect(root().querySelector('a')).toBeNull();
    http.expectNone(req => req.url === '/api/jobs');
  });
  it.each<UserRole | null>(['CUSTOMER', null])('should deny the list and handler without requests for %s', role => {
    user.set(role === null ? null : { ...TEST_CURRENT_USER, role }); render();
    fixture.componentInstance.loadJobs();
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
    fixture.componentInstance.loadJobs(); http.expectNone(() => true);
    pending.flush({ data: [] }); render();
  });
  it('should display all jobs, units and decimal server prices including zero', () => {
    render(); request().flush({ data: [TEST_JOB, TEST_KG_JOB, { ...TEST_JOB, id: 14, name: 'Free service', unitPrice: 0 }] }); render();
    const rows = Array.from(root().querySelectorAll('tbody tr'));
    expect(rows).toHaveLength(3);
    expect(rows[1].textContent).toContain('kg');
    expect(rows[1].textContent).toContain('1.250,50 FCFA');
    expect(rows[2].textContent).toContain('0,00 FCFA');
    expect(root().querySelector('.job-count')!.textContent).toContain('3 Leistungen');
  });
  it('should render description text safely rather than as markup', () => {
    render(); request().flush({ data: [{ ...TEST_JOB, description: '<img src=x onerror=alert(1)>' }] }); render();
    expect(root().querySelector('tbody img')).toBeNull();
    expect(root().querySelector('tbody')!.textContent).toContain('<img');
  });
  it('should display an empty state without a table', () => {
    render(); request().flush({ data: [] }); render();
    expect(root().querySelector('.empty-state')!.textContent).toContain('Keine Leistungen vorhanden');
    expect(root().querySelector('table')).toBeNull();
  });
  it.each([
    [0, 'Keine Verbindung'], [401, 'Sitzung ist abgelaufen'], [403, 'Keine Berechtigung'],
    [404, 'Leistungen konnten nicht geladen werden'], [500, 'Leistungen konnten nicht geladen werden']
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
    request().flush({ data: [TEST_JOB] }); render();
    expect(root().querySelector('.error-state')).toBeNull();
    root().querySelector<HTMLButtonElement>('.refresh-button')!.click(); render();
    expect(root().querySelector('table')).toBeNull();
    request().flush({ data: [{ ...TEST_JOB, name: 'Updated service' }] }); render();
    expect(root().querySelector('tbody')!.textContent).toContain('Updated service');
  });
  it('should cancel the request on destroy', () => {
    render(); const pending = request(); fixture.destroy(); expect(pending.cancelled).toBe(true);
  });
  it('should hide loaded data immediately when identity changes and reload for the new session', () => {
    render(); request().flush({ data: [TEST_JOB] }); render();
    version++; user.set({ ...TEST_CURRENT_USER, accountId: 99 });
    expect(fixture.componentInstance.jobs()).toEqual([]);
    render(); request().flush({ data: [] }); render();
    expect(root().querySelector('.empty-state')).not.toBeNull();
  });
  it('should hide data and cancel requests when permission is lost', () => {
    render(); const pending = request();
    user.set({ ...TEST_CURRENT_USER, role: 'CUSTOMER' });
    expect(fixture.componentInstance.jobs()).toEqual([]);
    render(); expect(pending.cancelled).toBe(true);
    http.expectNone(() => true);
  });
  it.each([false, true])('should discard a stale response before cancellation runs (error: %s)', error => {
    render(); const old = request(); version++; user.set({ ...TEST_CURRENT_USER, accountId: 99 });
    if (error) old.flush({}, { status: 500, statusText: 'Error' });
    else old.flush({ data: [TEST_JOB] });
    expect(fixture.componentInstance.jobs()).toEqual([]);
    expect(fixture.componentInstance.errorMessage()).toBeNull();
    render(); request().flush({ data: [] }); render();
  });
  it('should hide loaded jobs immediately after logout', () => {
    render(); request().flush({ data: [TEST_JOB] }); render();
    version++; user.set(null);
    expect(fixture.componentInstance.jobs()).toEqual([]);
    render(); expect(root().querySelector('table')).toBeNull();
    http.expectNone(() => true);
  });
});
