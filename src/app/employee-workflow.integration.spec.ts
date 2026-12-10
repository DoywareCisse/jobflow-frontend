import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NavigationEnd, provideRouter, Router } from '@angular/router';
import { filter, firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { authInterceptor } from './core/auth/auth-interceptor';
import { UserRole } from './core/auth/auth.models';
import { TEST_CURRENT_USER } from './core/auth/testing/auth.fixtures';
import { TEST_EMPLOYEE_DETAILS, createTestPage } from './features/employees/testing/employee.fixtures';
import { EmployeeDetailResponse } from './features/employees/models/employee.models';

// Real App, Router, AuthService, interceptor and EmployeeService; only the HTTP transport is simulated.
describe('Employee workflow integration', () => {
  let fixture: ComponentFixture<App>;
  let router: Router;
  let auth: AuthService;
  let http: HttpTestingController;
  const target: EmployeeDetailResponse = { ...TEST_EMPLOYEE_DETAILS, id: 43 };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideLocationMocks(), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()]
    });
    router = TestBed.inject(Router);
    // TestBed creates App without the normal application bootstrap listener.
    router.setUpLocationChangeListener();
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(App);
    await open('/login');
  });

  afterEach(() => {
    try { http.verify(); } finally { TestBed.resetTestingModule(); }
  });

  function root(): HTMLElement { return fixture.nativeElement as HTMLElement; }
  function render(): void { fixture.detectChanges(); TestBed.tick(); fixture.detectChanges(); }
  async function settle(): Promise<void> { render(); await fixture.whenStable(); render(); }
  async function open(url: string): Promise<void> { await router.navigateByUrl(url); render(); }
  function input(id: string, value: string): void {
    const field = root().querySelector<HTMLInputElement>(`#${id}`)!;
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    render();
  }
  function submit(): void {
    root().querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    render();
  }
  function click(selector: string): void { root().querySelector<HTMLButtonElement>(selector)!.click(); render(); }
  function api(method: string, url: string) {
    const request = http.expectOne(req => req.method === method && req.url === url);
    expect(request.request.headers.get('Authorization')).toBe('Bearer integration-session');
    return request;
  }
  async function login(role: UserRole = 'ADMIN'): Promise<void> {
    input('phone', '771234500'); input('password', 'SyntheticPassword123!'); submit();
    const loginRequest = http.expectOne('/api/auth/login');
    expect(loginRequest.request.headers.has('Authorization')).toBe(false);
    loginRequest.flush({ data: { token: 'integration-session' } });
    expect(auth.isAuthenticated()).toBe(false);
    api('GET', '/api/auth/me').flush({ data: {
      ...TEST_CURRENT_USER, role, employeeId: role === 'ADMIN' ? 42 : 44
    } });
    await settle();
    expect(router.url).toBe('/dashboard');
  }
  async function edit(employee: EmployeeDetailResponse = target): Promise<void> {
    await open(`/employees/${employee.id}/edit`);
    api('GET', `/api/admin/employees/${employee.id}`).flush({ data: employee });
    render();
  }
  function startWrite(method: string): void {
    if (method === 'PUT') submit();
    else if (method === 'PATCH') { click('.change-status'); click('.confirm-status'); }
    else { click('.request-archive'); click('.confirm-archive'); }
  }

  it('IW01 should connect login, create, list, edit, status and archive with real application services', async () => {
    await login();
    await open('/employees/create');
    input('firstName', target.firstName); input('lastName', target.lastName);
    input('phone', '771234501'); input('jobTitle', 'Reception'); submit();
    const create = api('POST', '/api/employees');
    expect(create.request.body).toEqual({ firstName: target.firstName, lastName: target.lastName,
      phone: '771234501', email: null, jobTitle: 'Reception' });
    const employee = { ...target, phone: '+221771234501' };
    create.flush({ data: { id: employee.id, firstName: employee.firstName, lastName: employee.lastName, phone: employee.phone } });
    render();
    expect(root().querySelector('.success-panel')).not.toBeNull();
    await open('/employees');
    const list = api('GET', '/api/admin/employees');
    expect(list.request.params.get('page')).toBe('0');
    expect(list.request.params.get('size')).toBe('20');
    list.flush({ data: createTestPage([employee]) }); render();
    expect(root().querySelector('.edit-link')?.getAttribute('href')).toBe('/employees/43/edit');
    await edit(employee);
    input('jobTitle', 'Supervisor'); submit();
    const put = api('PUT', '/api/employees/43');
    expect(put.request.body).toEqual({ firstName: employee.firstName, lastName: employee.lastName,
      phone: '771234501', email: null, jobTitle: 'Supervisor' });
    put.flush({ data: { id: 43, firstName: employee.firstName, lastName: employee.lastName, phone: employee.phone } }); render();
    await open('/employees');
    const updated = { ...employee, jobTitle: 'Supervisor' };
    api('GET', '/api/admin/employees').flush({ data: createTestPage([updated]) }); render();
    await edit(updated);
    expect(root().querySelector<HTMLInputElement>('#jobTitle')?.value).toBe('Supervisor');
    for (const status of ['INACTIVE', 'ACTIVE'] as const) {
      click('.change-status'); click('.confirm-status');
      const patch = api('PATCH', '/api/employees/43/status');
      expect(patch.request.body).toEqual({ employmentStatus: status });
      patch.flush({ data: { id: 43, firstName: employee.firstName, lastName: employee.lastName, phone: employee.phone } });
      api('GET', '/api/admin/employees/43').flush({ data: { ...updated, employmentStatus: status } }); render();
      expect(root().querySelector('.employment-status')?.textContent).toContain(status === 'ACTIVE' ? 'Aktiv' : 'Inaktiv');
    }
    click('.request-archive'); click('.confirm-archive');
    api('DELETE', '/api/employees/43').flush({ data: 'OK' }); render();
    expect(root().querySelector('.archive-success')).not.toBeNull();
    await open('/employees');
    api('GET', '/api/admin/employees').flush({ data: createTestPage([]) }); render();
    expect(root().querySelector('tbody tr')).toBeNull();
    expect(auth.isAuthenticated()).toBe(true);
  });

  it.each<UserRole>(['MANAGER', 'EMPLOYEE'])(
    'IW02 should restrict %s to basic data and reject edit/create navigation without admin requests', async role => {
      await login(role);
      await open('/employees');
      api('GET', '/api/employees').flush({ data: createTestPage([{
        id: 43, firstName: target.firstName, lastName: target.lastName, phone: target.phone
      }]) }); render();
      expect(root().querySelector('.edit-link')).toBeNull();
      expect(root().querySelector('.create-link')).toBeNull();
      expect(root().textContent).not.toContain('Reception');
      for (const url of ['/employees/create', '/employees/43/edit']) {
        await open(url);
        expect(router.url).toBe('/dashboard');
      }
      http.expectNone(req => req.url.startsWith('/api/admin/'));
    }
  );

  it.each(['/employees', '/employees/create', '/employees/43/edit'])(
    'IW03 should reject anonymous navigation to %s before any employee request', async url => {
      await open(url);
      expect(router.url).toBe('/login');
      http.expectNone(() => true);
    }
  );

  it.each(['PUT', 'PATCH', 'DELETE'])(
    'IW04 should clear the actual session and leave editing when %s returns 401', async method => {
      await login(); await edit(); startWrite(method);
      api(method, method === 'PATCH' ? '/api/employees/43/status' : '/api/employees/43')
        .flush({}, { status: 401, statusText: 'Unauthorized' });
      await settle();
      expect(auth.token()).toBeNull();
      expect(auth.currentUser()).toBeNull();
      expect(router.url).toBe('/login');
      expect(root().querySelector('app-employee-edit')).toBeNull();
    }
  );

  it.each(['PUT', 'PATCH', 'DELETE'])(
    'IW05 should retain the actual session and show an error when %s returns 403', async method => {
      await login(); await edit(); startWrite(method);
      api(method, method === 'PATCH' ? '/api/employees/43/status' : '/api/employees/43')
        .flush({}, { status: 403, statusText: 'Forbidden' });
      await settle();
      expect(auth.isAuthenticated()).toBe(true);
      expect(router.url).toBe('/employees/43/edit');
      expect(root().querySelector('[role="alert"]')?.textContent).toContain('Keine Berechtigung');
      expect(root().querySelector<HTMLInputElement>('#firstName')?.disabled).toBe(false);
    }
  );

  it('IW06 should redirect to login after confirmed self phone change without another protected request', async () => {
    await login(); await edit({ ...target, id: 42 });
    input('phone', '771234502'); submit();
    api('PUT', '/api/employees/42').flush({ data: { id: 42, firstName: target.firstName,
      lastName: target.lastName, phone: '+221771234502' } });
    await settle();
    expect(auth.isAuthenticated()).toBe(false);
    expect(router.url).toBe('/login');
    http.expectNone(() => true);
  });

  it('IW07 should preserve the actual session after last-admin rejection and prevent self archive', async () => {
    await login(); await edit({ ...target, id: 42 });
    expect(root().querySelector('.request-archive')).toBeNull();
    expect(root().querySelector('.self-archive-notice')).not.toBeNull();
    click('.change-status'); click('.confirm-status');
    api('PATCH', '/api/employees/42/status').flush({ message: 'At least one enabled administrator must remain' },
      { status: 409, statusText: 'Conflict' });
    await settle();
    expect(auth.isAuthenticated()).toBe(true);
    expect(root().querySelector('.status-error')?.textContent).toContain('Administrator muss erhalten bleiben');
  });

  it('IW08 should cancel an old edit on logout and load only basic data for a new employee session', async () => {
    await login(); await edit(); submit();
    const pending = api('PUT', '/api/employees/43');
    auth.logout(); await settle();
    expect(pending.cancelled).toBe(true);
    expect(root().querySelector('app-employee-edit')).toBeNull();
    await login('EMPLOYEE');
    await open('/employees');
    api('GET', '/api/employees').flush({ data: createTestPage([]) }); render();
    expect(root().querySelector('.edit-link')).toBeNull();
    http.expectNone(req => req.url.startsWith('/api/admin/'));
  });

  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE'])(
    'IW09 should paginate %s data and cancel obsolete HTTP requests', async role => {
      await login(role);
      await open('/employees');
      const url = role === 'ADMIN' ? '/api/admin/employees' : '/api/employees';
      const initial = api('GET', url);
      expect(initial.request.params.get('size')).toBe('20');
      const select = root().querySelector<HTMLSelectElement>('#employee-page-size')!;
      select.value = '5';
      select.dispatchEvent(new Event('change'));
      render();
      await settle();
      expect(initial.cancelled).toBe(true);
      const first = api('GET', url);
      expect(first.request.params.get('page')).toBe('0');
      expect(first.request.params.get('size')).toBe('5');
      first.flush({ data: createTestPage([target], 0, 5, 11) }); render();
      click('.next-page'); await settle();
      const next = api('GET', url);
      expect(next.request.params.get('page')).toBe('1');
      expect(next.request.params.get('size')).toBe('5');
      next.flush({ data: createTestPage([target], 1, 5, 11) }); render();
      expect(root().querySelector('.table-footer')!.textContent).toContain('Seite 2');
      if (role !== 'ADMIN') http.expectNone(req => req.url.startsWith('/api/admin/'));
    }
  );

  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE'])(
    'IW10 should debounce, cancel, paginate and clear the %s search through real services', async role => {
      await login(role); await open('/employees');
      const url = role === 'ADMIN' ? '/api/admin/employees' : '/api/employees';
      api('GET', url).flush({ data: createTestPage([target]) }); render();
      vi.useFakeTimers();
      try {
        input('employee-search', ' Diop ');
        http.expectNone(req => req.url === url);
        vi.advanceTimersByTime(299);
        http.expectNone(req => req.url === url);
        vi.advanceTimersByTime(1); await vi.advanceTimersByTimeAsync(0); render();
        const obsolete = api('GET', url);
        expect(obsolete.request.params.get('q')).toBe('Diop');
        input('employee-search', 'Workflow');
        expect(obsolete.cancelled).toBe(true);
        vi.advanceTimersByTime(300); await vi.advanceTimersByTimeAsync(0); render();
        const search = api('GET', url);
        expect(search.request.params.get('q')).toBe('Workflow');
        expect(search.request.params.get('page')).toBe('0');
        search.flush({ data: createTestPage([target], 0, 20, 21) }); render();
        click('.next-page'); await vi.advanceTimersByTimeAsync(0); render();
        const next = api('GET', url);
        expect(next.request.params.get('q')).toBe('Workflow');
        expect(next.request.params.get('page')).toBe('1');
        next.flush({ data: createTestPage([target], 1, 20, 21) }); render();
        click('.clear-search'); await vi.advanceTimersByTimeAsync(0); render();
        const cleared = api('GET', url);
        expect(cleared.request.params.has('q')).toBe(false);
        expect(cleared.request.params.get('page')).toBe('0');
        cleared.flush({ data: createTestPage([]) }); render();
        expect(root().querySelector('.empty-state')!.textContent).toContain('Keine Mitarbeiter vorhanden');
      } finally { vi.useRealTimers(); }
    }
  );

  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE'])(
    'IW11 should apply URL query parameters once using the %s endpoint', async role => {
      await login(role);
      await open('/employees?q=A%26B%2B%25_&page=2&size=5');
      const url = role === 'ADMIN' ? '/api/admin/employees' : '/api/employees';
      const request = api('GET', url);
      expect(request.request.params.get('q')).toBe('A&B+%_');
      expect(request.request.params.get('page')).toBe('2');
      expect(request.request.params.get('size')).toBe('5');
      request.flush({ data: createTestPage([target], 2, 5, 15) }); render();
      expect(root().querySelector<HTMLInputElement>('#employee-search')!.value).toBe('A&B+%_');
      expect(root().querySelector<HTMLSelectElement>('#employee-page-size')!.value).toBe('5');
      expect(root().querySelector('.table-footer')!.textContent).toContain('Seite 3');
      if (role !== 'ADMIN') http.expectNone(req => req.url.startsWith('/api/admin/'));
    }
  );

  it('IW12 should restore search and pagination through browser back and forward', async () => {
    await login(); await open('/employees?q=First&size=5');
    api('GET', '/api/admin/employees').flush({ data: createTestPage([target], 0, 5, 11) }); render();
    const location = TestBed.inject(Location);
    vi.useFakeTimers();
    try {
      input('employee-search', 'Second');
      await vi.advanceTimersByTimeAsync(300); render();
      let request = api('GET', '/api/admin/employees');
      expect(request.request.params.get('q')).toBe('Second');
      request.flush({ data: createTestPage([target], 0, 5, 11) }); render();
      click('.next-page'); await vi.advanceTimersByTimeAsync(0); render();
      request = api('GET', '/api/admin/employees');
      expect(request.request.params.get('page')).toBe('1');
      request.flush({ data: createTestPage([target], 1, 5, 11) }); render();
      for (const [direction, query] of [['back', 'Second'], ['back', 'First'], ['forward', 'Second']] as const) {
        location[direction](); await vi.advanceTimersByTimeAsync(0); render();
        request = api('GET', '/api/admin/employees');
        expect(request.request.params.get('q')).toBe(query);
        expect(request.request.params.get('page')).toBe('0');
        expect(request.request.params.get('size')).toBe('5');
        request.flush({ data: createTestPage([target], 0, 5, 11) }); render();
        expect(root().querySelector<HTMLInputElement>('#employee-search')!.value).toBe(query);
        expect(root().querySelector('.table-footer')!.textContent).toContain('Seite 1');
      }
    } finally { vi.useRealTimers(); }
  });

  it('IW13 should cancel obsolete HTTP and draft timers on URL changes in the reused list', async () => {
    await login(); await open('/employees?q=First');
    const obsolete = api('GET', '/api/admin/employees');
    const instance = root().querySelector('app-employee-list');
    await open('/employees?q=Second&size=10');
    expect(root().querySelector('app-employee-list')).toBe(instance);
    expect(obsolete.cancelled).toBe(true);
    api('GET', '/api/admin/employees').flush({ data: createTestPage([target], 0, 10) }); render();
    vi.useFakeTimers();
    try {
      input('employee-search', 'Uncommitted');
      await router.navigateByUrl('/employees?q=Restored&size=5'); render();
      const restored = api('GET', '/api/admin/employees');
      expect(restored.request.params.get('q')).toBe('Restored');
      restored.flush({ data: createTestPage([target], 0, 5) }); render();
      await vi.advanceTimersByTimeAsync(300); render();
      http.expectNone(req => req.url.includes('/employees'));
      expect(root().querySelector<HTMLInputElement>('#employee-search')!.value).toBe('Restored');
    } finally { vi.useRealTimers(); }
  });

  it('IW14 should canonicalize unsafe parameters without duplicate HTTP or losing unrelated URL values', async () => {
    await login();
    await open('/employees?q=One&q=Two&page=2147483648&size=1&tab=kept#section');
    await settle();
    const request = api('GET', '/api/admin/employees');
    expect(request.request.params.get('page')).toBe('0');
    expect(request.request.params.get('size')).toBe('20');
    expect(request.request.params.has('q')).toBe(false);
    request.flush({ data: createTestPage([target]) }); render();
    expect(router.parseUrl(router.url).queryParams).toEqual({ tab: 'kept' });
    expect(router.parseUrl(router.url).fragment).toBe('section');
    http.expectNone(req => req.url.includes('/employees'));
  });

  it('IW15 should correct an unavailable page in the URL and load only the final valid page', async () => {
    await login(); await open('/employees?q=Match&page=9&size=5');
    api('GET', '/api/admin/employees').flush({ data: createTestPage([], 9, 5, 6) });
    await settle();
    const corrected = api('GET', '/api/admin/employees');
    expect(corrected.request.params.get('page')).toBe('1');
    expect(corrected.request.params.get('q')).toBe('Match');
    corrected.flush({ data: createTestPage([target], 1, 5, 6) }); render();
    expect(router.parseUrl(router.url).queryParams).toEqual({ q: 'Match', page: '1', size: '5' });
    expect(root().querySelector('.table-footer')!.textContent).toContain('Seite 2');
  });

  it('IW16 should let the latest rapid size navigation win without a cancellation error', async () => {
    await login(); await open('/employees');
    api('GET', '/api/admin/employees').flush({ data: createTestPage([target]) }); render();
    const select = root().querySelector<HTMLSelectElement>('#employee-page-size')!;
    for (const value of ['10', '5']) {
      select.value = value; select.dispatchEvent(new Event('change')); render();
    }
    await settle();
    const request = api('GET', '/api/admin/employees');
    expect(request.request.params.get('size')).toBe('5');
    expect(root().querySelector('.error-state')).toBeNull();
    request.flush({ data: createTestPage([target], 0, 5) }); render();
    expect(router.parseUrl(router.url).queryParams).toEqual({ size: '5' });
  });

  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE'])(
    'IW17 should combine search, size, pagination, history and refresh for %s', async role => {
      await login(role); await open('/employees');
      const url = role === 'ADMIN' ? '/api/admin/employees' : '/api/employees';
      const row = role === 'ADMIN' ? target : {
        id: target.id, firstName: target.firstName, lastName: target.lastName, phone: target.phone
      };
      api('GET', url).flush({ data: createTestPage([row]) }); render();
      vi.useFakeTimers();
      try {
        input('employee-search', ' Diop ');
        await vi.advanceTimersByTimeAsync(300); render();
        const search = api('GET', url);
        expect(search.request.params.get('q')).toBe('Diop');
        search.flush({ data: createTestPage([row], 0, 20, 6) }); render();
        const select = root().querySelector<HTMLSelectElement>('#employee-page-size')!;
        select.value = '5'; select.dispatchEvent(new Event('change'));
        await vi.advanceTimersByTimeAsync(0); render();
        const resized = api('GET', url);
        expect(resized.request.params.get('q')).toBe('Diop');
        expect(resized.request.params.get('size')).toBe('5');
        expect(resized.request.params.get('page')).toBe('0');
        resized.flush({ data: createTestPage([row], 0, 5, 6) }); render();
        expect(root().querySelector('.employee-count')!.textContent).toContain('6');
        click('.next-page'); await vi.advanceTimersByTimeAsync(0); render();
        const next = api('GET', url);
        expect(next.request.params.get('page')).toBe('1');
        next.flush({ data: createTestPage([row], 1, 5, 6) }); render();
        expect(root().querySelector<HTMLButtonElement>('.next-page')!.disabled).toBe(true);
        for (const [direction, page] of [['back', 0], ['forward', 1]] as const) {
          TestBed.inject(Location)[direction](); await vi.advanceTimersByTimeAsync(0); render();
          const restored = api('GET', url);
          expect(restored.request.params.get('q')).toBe('Diop');
          expect(restored.request.params.get('size')).toBe('5');
          expect(restored.request.params.get('page')).toBe(String(page));
          restored.flush({ data: createTestPage([row], page, 5, 6) }); render();
          expect(root().querySelector<HTMLInputElement>('#employee-search')!.value).toBe('Diop');
          expect(root().querySelector<HTMLSelectElement>('#employee-page-size')!.value).toBe('5');
        }
        const currentUrl = router.url;
        click('.page-actions .button-secondary');
        const refresh = api('GET', url);
        expect(refresh.request.params.get('q')).toBe('Diop');
        expect(refresh.request.params.get('page')).toBe('1');
        expect(refresh.request.params.get('size')).toBe('5');
        refresh.flush({ data: createTestPage([row], 1, 5, 6) }); render();
        expect(router.url).toBe(currentUrl);
        expect(root().querySelector('.edit-link') !== null).toBe(role === 'ADMIN');
        const headers = Array.from(root().querySelectorAll('th'), th => th.textContent!.trim());
        expect(headers).toEqual(role === 'ADMIN'
          ? ['ID', 'Name', 'Telefon', 'E-Mail', 'Position', 'Status', 'Aktionen']
          : ['ID', 'Name', 'Telefon']);
        if (role !== 'ADMIN') http.expectNone(req => req.url.startsWith('/api/admin/'));
      } finally { vi.useRealTimers(); }
    }
  );

  it('IW18 should show no search matches and clear the filter while preserving page size', async () => {
    await login(); await open('/employees?q=Missing&size=5');
    api('GET', '/api/admin/employees').flush({ data: createTestPage([], 0, 5) }); render();
    expect(root().querySelector('.empty-state')!.textContent).toContain('Keine Treffer');
    expect(root().querySelector('.table-footer')).toBeNull();
    expect(root().querySelector('tbody')).toBeNull();
    click('.clear-search'); await settle();
    const cleared = api('GET', '/api/admin/employees');
    expect(cleared.request.params.has('q')).toBe(false);
    expect(cleared.request.params.get('page')).toBe('0');
    expect(cleared.request.params.get('size')).toBe('5');
    cleared.flush({ data: createTestPage([target], 0, 5) }); render();
    expect(router.parseUrl(router.url).queryParams).toEqual({ size: '5' });
    expect(root().querySelector('.empty-state')).toBeNull();
    expect(root().querySelector('.edit-link')).not.toBeNull();
  });

  it.each([0, 500])('IW19 should recover from HTTP %s with the same filtered page and URL', async status => {
    await login(); await open('/employees?q=Diop&page=1&size=5');
    const currentUrl = router.url;
    const failed = api('GET', '/api/admin/employees');
    if (status === 0) failed.error(new ProgressEvent('error'));
    else failed.flush({}, { status, statusText: 'Server Error' });
    render();
    expect(root().querySelector('.error-state')!.textContent).toContain(status === 0
      ? 'Keine Verbindung zum Server.' : 'Mitarbeiter konnten nicht geladen werden.');
    expect(root().querySelector('tbody')).toBeNull();
    expect(auth.isAuthenticated()).toBe(true);
    http.expectNone(req => req.url.includes('/employees'));
    click('.retry-button');
    const retry = api('GET', '/api/admin/employees');
    expect(retry.request.params.get('q')).toBe('Diop');
    expect(retry.request.params.get('page')).toBe('1');
    expect(retry.request.params.get('size')).toBe('5');
    retry.flush({ data: createTestPage([target], 1, 5, 6) }); render();
    expect(root().querySelector('.error-state')).toBeNull();
    expect(root().querySelector('.table-footer')!.textContent).toContain('Seite 2');
    expect(router.url).toBe(currentUrl);
  });

  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE'])(
    'IW20 should log out %s when a filtered page returns 401', async role => {
      await login(role); await open('/employees?q=Diop&size=5');
      const url = role === 'ADMIN' ? '/api/admin/employees' : '/api/employees';
      api('GET', url).flush({}, { status: 401, statusText: 'Unauthorized' });
      await settle();
      expect(auth.isAuthenticated()).toBe(false);
      expect(auth.token()).toBeNull();
      expect(router.url).toBe('/login');
      expect(root().querySelector('app-employee-list')).toBeNull();
      http.expectNone(req => req.url.includes('/employees'));
    }
  );

  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE'])(
    'IW21 should preserve the %s session and filter after a forbidden page', async role => {
      await login(role); await open('/employees?q=Diop&page=1&size=5');
      const currentUrl = router.url;
      const url = role === 'ADMIN' ? '/api/admin/employees' : '/api/employees';
      api('GET', url).flush({}, { status: 403, statusText: 'Forbidden' });
      await settle();
      expect(auth.isAuthenticated()).toBe(true);
      expect(router.url).toBe(currentUrl);
      expect(root().querySelector('.error-state')!.textContent).toContain('Keine Berechtigung');
      expect(root().querySelector<HTMLInputElement>('#employee-search')!.value).toBe('Diop');
      expect(root().querySelector('tbody')).toBeNull();
      http.expectNone(req => req.url.includes('/employees'));
    }
  );

  it('IW22 should restore the filtered list with fresh data after editing and browser back', async () => {
    await login(); await open('/employees?q=Diop&page=1&size=5');
    const listUrl = router.url;
    api('GET', '/api/admin/employees').flush({ data: createTestPage([target], 1, 5, 6) }); render();
    root().querySelector<HTMLAnchorElement>('.edit-link')!.click(); await settle();
    expect(router.url).toBe('/employees/43/edit');
    api('GET', '/api/admin/employees/43').flush({ data: target }); render();
    input('jobTitle', 'Supervisor'); submit();
    api('PUT', '/api/employees/43').flush({ data: {
      id: target.id, firstName: target.firstName, lastName: target.lastName, phone: target.phone
    } }); render();
    expect(root().querySelector('.success-panel')).not.toBeNull();
    const returned = firstValueFrom(router.events.pipe(filter(event => event instanceof NavigationEnd)));
    TestBed.inject(Location).back(); await returned; await settle();
    const restored = api('GET', '/api/admin/employees');
    expect(restored.request.params.get('q')).toBe('Diop');
    expect(restored.request.params.get('page')).toBe('1');
    expect(restored.request.params.get('size')).toBe('5');
    restored.flush({ data: createTestPage([{ ...target, jobTitle: 'Supervisor' }], 1, 5, 6) }); render();
    expect(router.url).toBe(listUrl);
    expect(root().querySelector<HTMLInputElement>('#employee-search')!.value).toBe('Diop');
    expect(root().querySelector<HTMLSelectElement>('#employee-page-size')!.value).toBe('5');
    expect(root().querySelector('.table-footer')!.textContent).toContain('Seite 2');
    expect(root().querySelector('tbody')!.textContent).toContain('Supervisor');
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('IW23 should cancel a filtered read on logout and keep the next role on basic data', async () => {
    await login(); await open('/employees?q=Diop&page=1&size=5');
    const pending = api('GET', '/api/admin/employees');
    auth.logout(); await settle();
    expect(pending.cancelled).toBe(true);
    expect(router.url).toBe('/login');
    await login('EMPLOYEE'); await open('/employees?q=Diop&size=5');
    const basic = api('GET', '/api/employees');
    expect(basic.request.params.get('q')).toBe('Diop');
    basic.flush({ data: createTestPage([{
      id: target.id, firstName: target.firstName, lastName: target.lastName, phone: target.phone
    }], 0, 5) }); render();
    expect(root().querySelector('.edit-link')).toBeNull();
    http.expectNone(req => req.url.startsWith('/api/admin/'));
  });
});
