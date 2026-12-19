import { ConfirmationService } from './shared/ui/confirmation.service';
import { of as confirmationResult } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { authInterceptor } from './core/auth/auth-interceptor';
import { UserRole } from './core/auth/auth.models';
import { TEST_CURRENT_USER } from './core/auth/testing/auth.fixtures';
import { TEST_JOB, TEST_KG_JOB } from './features/jobs/testing/job.fixtures';

// Real application, guards, auth, interceptor and catalogue service; simulated HTTP transport.
describe('Job catalogue workflow integration', () => {
  let fixture: ComponentFixture<App>;
  let router: Router;
  let http: HttpTestingController;
  let auth: AuthService;
  beforeEach(async () => {
    vi.spyOn(ConfirmationService.prototype, 'confirm').mockReturnValue(confirmationResult(true));
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes),
      provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()] });
    router = TestBed.inject(Router); http = TestBed.inject(HttpTestingController); auth = TestBed.inject(AuthService);
    fixture = TestBed.createComponent(App); await open('/login');
  });
  afterEach(() => { try { http.verify(); } finally { vi.restoreAllMocks(); TestBed.resetTestingModule(); } });
  function root(): HTMLElement { return fixture.nativeElement; }
  function render(): void { fixture.detectChanges(); TestBed.tick(); fixture.detectChanges(); }
  async function settle(): Promise<void> { render(); await fixture.whenStable(); render(); }
  async function open(url: string): Promise<void> { await router.navigateByUrl(url); render(); }
  function api(url: string) {
    const request = http.expectOne(req => req.url === url);
    expect(request.request.headers.get('Authorization')).toBe('Bearer catalogue-session');
    return request;
  }
  async function login(role: UserRole): Promise<void> {
    for (const [id, value] of [['phone', '771234500'], ['password', 'SyntheticPassword123!']]) {
      const field = root().querySelector<HTMLInputElement>(`#${id}`)!;
      field.value = value; field.dispatchEvent(new Event('input', { bubbles: true }));
    }
    render(); root().querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); render();
    http.expectOne('/api/auth/login').flush({ data: { token: 'catalogue-session' } });
    api('/api/auth/me').flush({ data: { ...TEST_CURRENT_USER, role,
      accountType: role === 'CUSTOMER' ? 'CUSTOMER' : 'EMPLOYEE',
      employeeId: role === 'CUSTOMER' ? null : 42, customerId: role === 'CUSTOMER' ? 81 : null } });
    await settle();
  }

  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE', 'ACCOUNTING'])('should navigate to the read-only list as %s with the authenticated API contract', async role => {
    await login(role);
    root().querySelector<HTMLAnchorElement>('nav a[href="/jobs"]')!.click(); await settle();
    expect(router.url).toBe('/jobs');
    const request = api('/api/jobs');
    expect(request.request.method).toBe('GET');
    expect(request.request.params.keys()).toEqual([]);
    request.flush({ data: [TEST_JOB, TEST_KG_JOB] }); render();
    expect(root().querySelector('app-job-list tbody')!.textContent).toContain(TEST_JOB.name);
    expect(root().querySelector('app-job-list form')).toBeNull();
    expect(!!root().querySelector('app-job-list a[href="/jobs/create"]')).toBe(role==='ADMIN');
    expect(root().querySelector('nav a[href="/jobs"]')!.getAttribute('aria-current')).toBe('page');
    http.expectNone(req => req.url.includes('/jobs'));
  });
  it.each<UserRole>(['CUSTOMER'])('should hide navigation and reject catalogue navigation for %s before HTTP', async role => {
    await login(role);
    expect(root().querySelector('nav a[href="/jobs"]')).toBeNull();
    await open('/jobs');
    expect(router.url).toBe('/dashboard');
    expect(root().querySelector('app-job-list')).toBeNull();
    http.expectNone(req => req.url.includes('/jobs'));
  });
  it('should reject anonymous catalogue navigation without a request', async () => {
    await open('/jobs'); expect(router.url).toBe('/login'); http.expectNone(() => true);
  });
  it.each([401, 403])('should apply existing session semantics to catalogue HTTP %s', async status => {
    await login('ADMIN'); await open('/jobs');
    api('/api/jobs').flush({}, { status, statusText: 'Denied' }); await settle();
    expect(auth.isAuthenticated()).toBe(status !== 401);
    expect(router.url).toBe(status === 401 ? '/login' : '/jobs');
    if (status === 403) expect(root().querySelector('app-job-list [role="alert"]')!.textContent).toContain('Keine Berechtigung');
    expect(root().querySelector('tbody')).toBeNull(); http.expectNone(req => req.url.includes('/jobs'));
  });
  it('should cancel a pending list when navigating away', async () => {
    await login('ADMIN'); await open('/jobs'); const pending = api('/api/jobs');
    await open('/dashboard'); expect(pending.cancelled).toBe(true);
    http.expectNone(req => req.url.includes('/jobs'));
  });
  it('should cancel a pending list after logout and protect subsequent navigation', async () => {
    await login('ADMIN'); await open('/jobs'); const pending = api('/api/jobs');
    root().querySelector<HTMLButtonElement>('header .logout-button')!.click(); http.expectOne('/api/auth/logout').flush(null); await settle();
    expect(pending.cancelled).toBe(true); expect(router.url).toBe('/login');
    await open('/jobs'); expect(router.url).toBe('/login'); http.expectNone(() => true);
  });
  it('should reload the catalogue when returning through the menu', async () => {
    await login('ACCOUNTING');
    root().querySelector<HTMLAnchorElement>('nav a[href="/jobs"]')!.click(); await settle();
    api('/api/jobs').flush({ data: [TEST_JOB] }); render();
    await open('/dashboard');
    root().querySelector<HTMLAnchorElement>('nav a[href="/jobs"]')!.click(); await settle();
    expect(root().querySelector('tbody')).toBeNull();
    api('/api/jobs').flush({ data: [{ ...TEST_JOB, unitPrice: 750 }] }); render();
    expect(root().querySelector('tbody')!.textContent).toContain('750,00 f');
  });
  it('should recover through the retry button without any catalogue mutation', async () => {
    await login('MANAGER'); await open('/jobs');
    api('/api/jobs').flush({}, { status: 500, statusText: 'Error' }); await settle();
    http.expectNone(req => req.url === '/api/jobs');
    root().querySelector<HTMLButtonElement>('.retry-button')!.click(); render();
    const request = api('/api/jobs'); expect(request.request.method).toBe('GET');
    request.flush({ data: [] }); render();
    expect(root().querySelector('.empty-state')!.textContent).toContain('Keine Leistungen vorhanden');
    http.expectNone(req => req.method !== 'GET');
  });
  function chooseShirt(): void {
    root().querySelector<HTMLButtonElement>('.assign-image')!.click();render();
    const select=root().querySelector<HTMLSelectElement>('#illustrationKey')!;select.value='SHIRT';select.dispatchEvent(new Event('change',{bubbles:true}));render();
  }
  it('should assign an image as ADMIN using only a key PATCH and a fresh GET', async () => {
    await login('ADMIN');await open('/jobs');api('/api/jobs').flush({data:[TEST_JOB]});render();chooseShirt();
    root().querySelector<HTMLButtonElement>('.save-image')!.click();render();
    const patch=api('/api/jobs/'+TEST_JOB.id+'/illustration');expect(patch.request.method).toBe('PATCH');expect(patch.request.body).toEqual({illustrationKey:'SHIRT'});
    patch.flush({data:{...TEST_JOB,illustrationKey:'SHIRT'}});render();api('/api/jobs').flush({data:[{...TEST_JOB,illustrationKey:'SHIRT'}]});render();
    expect(root().querySelector<HTMLImageElement>('tbody img')!.getAttribute('src')).toContain('/shirt.webp');
  });
  it('should terminate the session on an image PATCH 401 without replaying the write', async () => {
    await login('ADMIN');await open('/jobs');api('/api/jobs').flush({data:[TEST_JOB]});render();chooseShirt();
    root().querySelector<HTMLButtonElement>('.save-image')!.click();render();api('/api/jobs/'+TEST_JOB.id+'/illustration').flush({}, {status:401,statusText:'Unauthorized'});await settle();
    expect(router.url).toBe('/login');http.expectNone(req=>req.url.includes('/api/jobs'));expect(ConfirmationService.prototype.confirm).not.toHaveBeenCalled();
  });
  it('should guard unsaved image navigation through the real router', async () => {
    await login('ADMIN');await open('/jobs');api('/api/jobs').flush({data:[TEST_JOB]});render();chooseShirt();
    vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));await open('/dashboard');expect(router.url).toBe('/jobs');http.expectNone(()=>true);
    root().querySelector<HTMLButtonElement>('.cancel-image')!.click();render();await open('/dashboard');expect(router.url).toBe('/dashboard');
  });
});
