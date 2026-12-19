import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from './app';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { authInterceptor } from './core/auth/auth-interceptor';
import { UserRole } from './core/auth/auth.models';
import { TEST_CURRENT_USER } from './core/auth/testing/auth.fixtures';
import { createCustomerPage, TEST_CUSTOMER } from './features/customers/testing/customer.fixtures';

// Real application, guards, auth, interceptor and customer service; simulated HTTP transport.
describe('Customer list workflow integration', () => {
  let fixture: ComponentFixture<App>;
  let router: Router;
  let http: HttpTestingController;
  let auth: AuthService;
  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes),
      provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()] });
    router = TestBed.inject(Router); http = TestBed.inject(HttpTestingController); auth = TestBed.inject(AuthService);
    fixture = TestBed.createComponent(App); await open('/login');
  });
  afterEach(() => { try { http.verify(); } finally { TestBed.resetTestingModule(); } });
  function root(): HTMLElement { return fixture.nativeElement; }
  function render(): void { fixture.detectChanges(); TestBed.tick(); fixture.detectChanges(); }
  async function settle(): Promise<void> { render(); await fixture.whenStable(); render(); }
  async function open(url: string): Promise<void> { await router.navigateByUrl(url); render(); }
  function api(url: string) {
    const request = http.expectOne(req => req.url === url);
    expect(request.request.headers.get('Authorization')).toBe('Bearer customer-list-session');
    return request;
  }
  async function login(role: UserRole): Promise<void> {
    for (const [id, value] of [['phone', '771234500'], ['password', 'SyntheticPassword123!']]) {
      const field = root().querySelector<HTMLInputElement>(`#${id}`)!;
      field.value = value; field.dispatchEvent(new Event('input', { bubbles: true }));
    }
    render(); root().querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); render();
    http.expectOne('/api/auth/login').flush({ data: { token: 'customer-list-session' } });
    api('/api/auth/me').flush({ data: { ...TEST_CURRENT_USER, role,
      accountType: role === 'CUSTOMER' ? 'CUSTOMER' : 'EMPLOYEE',
      employeeId: role === 'CUSTOMER' ? null : 42, customerId: role === 'CUSTOMER' ? 81 : null } });
    await settle();
  }

  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE'])('should navigate to the read-only list as %s with the authenticated API contract', async role => {
    await login(role);
    root().querySelector<HTMLAnchorElement>('nav a[href="/customers"]')!.click(); await settle();
    expect(router.url).toBe('/customers');
    const request = api('/api/customers');
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('page')).toBe('0');
    expect(request.request.params.get('size')).toBe('20');
    request.flush({ data: createCustomerPage([TEST_CUSTOMER]) }); render();
    expect(root().querySelector('app-customer-list tbody')!.textContent).toContain('Awa Fall');
    expect(root().querySelectorAll('app-customer-list form')).toHaveLength(1);
    expect(root().querySelector('app-customer-list form')?.getAttribute('role')).toBe('search');
    expect(root().querySelector('app-customer-list input[formControlName="firstName"]')).toBeNull();
    expect(root().querySelector('app-customer-list a[href="/archive?type=customers"]')).not.toBeNull();
    expect(root().querySelector('nav a[href="/customers"]')!.getAttribute('aria-current')).toBe('page');
    http.expectNone(req => req.url.includes('/customers'));
  });
  it.each<UserRole>(['ACCOUNTING', 'CUSTOMER'])('should hide navigation and reject customer list navigation for %s before HTTP', async role => {
    await login(role);
    expect(root().querySelector('nav a[href="/customers"]')).toBeNull();
    await open('/customers');
    expect(router.url).toBe('/dashboard');
    expect(root().querySelector('app-customer-list')).toBeNull();
    http.expectNone(req => req.url.includes('/customers'));
  });
  it('should reject anonymous customer navigation without a request', async () => {
    await open('/customers'); expect(router.url).toBe('/login'); http.expectNone(() => true);
  });
  it.each([401, 403])('should apply existing session semantics to customer HTTP %s', async status => {
    await login('ADMIN'); await open('/customers');
    api('/api/customers').flush({}, { status, statusText: 'Denied' }); await settle();
    expect(auth.isAuthenticated()).toBe(status !== 401);
    expect(router.url).toBe(status === 401 ? '/login' : '/customers');
    if (status === 403) expect(root().querySelector('app-customer-list [role="alert"]')!.textContent).toContain('Keine Berechtigung');
    expect(root().querySelector('tbody')).toBeNull(); http.expectNone(req => req.url.includes('/customers'));
  });
  it('should cancel a pending list when navigating away', async () => {
    await login('ADMIN'); await open('/customers'); const pending = api('/api/customers');
    await open('/dashboard'); expect(pending.cancelled).toBe(true);
    http.expectNone(req => req.url.includes('/customers'));
  });
  it('should cancel a pending list after logout and protect subsequent navigation', async () => {
    await login('ADMIN'); await open('/customers'); const pending = api('/api/customers');
    root().querySelector<HTMLButtonElement>('header .logout-button')!.click(); http.expectOne('/api/auth/logout').flush(null); await settle();
    expect(pending.cancelled).toBe(true); expect(router.url).toBe('/login');
    await open('/customers'); expect(router.url).toBe('/login'); http.expectNone(() => true);
  });
});
