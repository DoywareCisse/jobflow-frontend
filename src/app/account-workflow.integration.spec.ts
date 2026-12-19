import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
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
import { createAccountPage, TEST_ACCOUNT } from './features/accounts/testing/account.fixtures';

// Real application, guards, auth, interceptor and account service; simulated HTTP transport.
describe('Account list workflow integration', () => {
  let fixture: ComponentFixture<App>;
  let router: Router;
  let http: HttpTestingController;
  let auth: AuthService;
  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes), provideLocationMocks(),
      provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()] });
    router = TestBed.inject(Router); router.setUpLocationChangeListener(); http = TestBed.inject(HttpTestingController); auth = TestBed.inject(AuthService);
    fixture = TestBed.createComponent(App); await open('/login');
  });
  afterEach(() => { try { http.verify(); } finally { TestBed.resetTestingModule(); } });
  function root(): HTMLElement { return fixture.nativeElement; }
  function render(): void { fixture.detectChanges(); TestBed.tick(); fixture.detectChanges(); }
  async function settle(): Promise<void> { render(); await fixture.whenStable(); render(); }
  async function open(url: string): Promise<void> { await router.navigateByUrl(url); render(); }
  function api(url: string) {
    const request = http.expectOne(req => req.url === url);
    expect(request.request.headers.get('Authorization')).toBe('Bearer account-list-session');
    return request;
  }
  async function login(role: UserRole, accountId = TEST_CURRENT_USER.accountId, employeeId = 42): Promise<void> {
    for (const [id, value] of [['phone', '771234500'], ['password', 'SyntheticPassword123!']]) {
      const field = root().querySelector<HTMLInputElement>(`#${id}`)!;
      field.value = value; field.dispatchEvent(new Event('input', { bubbles: true }));
    }
    render(); root().querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); render();
    http.expectOne('/api/auth/login').flush({ data: { token: 'account-list-session' } });
    api('/api/auth/me').flush({ data: { ...TEST_CURRENT_USER, role, accountId,
      accountType: role === 'CUSTOMER' ? 'CUSTOMER' : 'EMPLOYEE',
      employeeId: role === 'CUSTOMER' ? null : employeeId, customerId: role === 'CUSTOMER' ? 81 : null } });
    await settle();
  }

  it.each<UserRole>(['ADMIN'])('should navigate to the read-only list as %s with the authenticated API contract', async role => {
    await login(role);
    root().querySelector<HTMLAnchorElement>('nav a[href="/accounts"]')!.click(); await settle();
    expect(router.url).toBe('/accounts');
    const request = api('/api/accounts/employees');
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('page')).toBe('0');
    expect(request.request.params.get('size')).toBe('20');
    request.flush({ data: createAccountPage([TEST_ACCOUNT]) }); render();
    expect(root().querySelector('app-account-list tbody')!.textContent).toContain('Awa Fall');
    expect(root().querySelector('app-account-list form')).toBeNull();
    expect(root().querySelector('.create-account-link')!.getAttribute('href')).toBe('/accounts/create');
    expect(root().querySelector('nav a[href="/accounts"]')!.getAttribute('aria-current')).toBe('page');
    http.expectNone(req => req.url.includes('/accounts'));
  });
  it.each<UserRole>(['MANAGER', 'EMPLOYEE', 'ACCOUNTING', 'CUSTOMER'])('should hide navigation and reject account list navigation for %s before HTTP', async role => {
    await login(role);
    expect(root().querySelector('nav a[href="/accounts"]')).toBeNull();
    await open('/accounts/create');
    expect(router.url).toBe('/dashboard');
    expect(root().querySelector('app-account-list')).toBeNull();
    http.expectNone(req => req.url.includes('/accounts'));
  });
  it('should reject anonymous account navigation without a request', async () => {
    await open('/accounts'); expect(router.url).toBe('/login'); http.expectNone(() => true);
  });
  it.each([401, 403])('should apply existing session semantics to account HTTP %s', async status => {
    await login('ADMIN'); await open('/accounts');
    api('/api/accounts/employees').flush({}, { status, statusText: 'Denied' }); await settle();
    expect(auth.isAuthenticated()).toBe(status !== 401);
    expect(router.url).toBe(status === 401 ? '/login' : '/accounts');
    if (status === 403) expect(root().querySelector('app-account-list [role="alert"]')!.textContent).toContain('Keine Berechtigung');
    expect(root().querySelector('tbody')).toBeNull(); http.expectNone(req => req.url.includes('/accounts'));
  });
  it('should cancel a pending list when navigating away', async () => {
    await login('ADMIN'); await open('/accounts'); const pending = api('/api/accounts/employees');
    await open('/dashboard'); expect(pending.cancelled).toBe(true);
    http.expectNone(req => req.url.includes('/accounts'));
  });
  it('should cancel a pending list after logout and protect subsequent navigation', async () => {
    await login('ADMIN'); await open('/accounts'); const pending = api('/api/accounts/employees');
    root().querySelector<HTMLButtonElement>('header .logout-button')!.click(); http.expectOne('/api/auth/logout').flush(null); await settle();
    expect(pending.cancelled).toBe(true); expect(router.url).toBe('/login');
    await open('/accounts'); expect(router.url).toBe('/login'); http.expectNone(() => true);
  });

  function search(value: string): void {
    const field = root().querySelector<HTMLInputElement>('#account-search')!;
    field.value = value; field.dispatchEvent(new Event('input')); render();
  }
  function click(selector: string): void { root().querySelector<HTMLButtonElement>(selector)!.click(); render(); }

  it('should combine debounced search, cancellation, size, paging, history, retry and clear', async () => {
    await login('ADMIN'); await open('/accounts');
    const initial = api('/api/accounts/employees');
    vi.useFakeTimers();
    try {
      search(' Fi'); expect(initial.cancelled).toBe(true);
      await vi.advanceTimersByTimeAsync(200); search(' Fixture ');
      await vi.advanceTimersByTimeAsync(299); http.expectNone(req => req.url.includes('/accounts/'));
      await vi.advanceTimersByTimeAsync(1); render();
      const obsolete = api('/api/accounts/employees');
      expect(obsolete.request.params.get('q')).toBe('Fixture');
      search('Fall'); expect(obsolete.cancelled).toBe(true);
      await vi.advanceTimersByTimeAsync(300); render();
      const filtered = api('/api/accounts/employees');
      expect(filtered.request.params.get('q')).toBe('Fall');
      filtered.flush({ data: createAccountPage([TEST_ACCOUNT], 6) }); render();
      const select = root().querySelector<HTMLSelectElement>('#account-page-size')!;
      select.value = '5'; select.dispatchEvent(new Event('change'));
      await vi.advanceTimersByTimeAsync(0); render();
      const resized = api('/api/accounts/employees');
      expect(resized.request.params.get('page')).toBe('0'); expect(resized.request.params.get('size')).toBe('5');
      expect(resized.request.params.get('q')).toBe('Fall');
      resized.flush({ data: createAccountPage([TEST_ACCOUNT], 6, 0, 5) }); render();
      click('.next-page'); await vi.advanceTimersByTimeAsync(0); render();
      const next = api('/api/accounts/employees'); expect(next.request.params.get('page')).toBe('1');
      next.flush({ data: createAccountPage([TEST_ACCOUNT], 6, 1, 5) }); render();
      expect(root().querySelector<HTMLButtonElement>('.next-page')!.disabled).toBe(true);
      for (const [direction, page] of [['back', 0], ['forward', 1]] as const) {
        TestBed.inject(Location)[direction](); await vi.advanceTimersByTimeAsync(0); render();
        const restored = api('/api/accounts/employees');
        expect(restored.request.params.get('q')).toBe('Fall'); expect(restored.request.params.get('page')).toBe(String(page));
        restored.flush({ data: createAccountPage([TEST_ACCOUNT], 6, page, 5) }); render();
      }
      const currentUrl = router.url;
      click('.refresh-button'); api('/api/accounts/employees').flush({}, { status: 500, statusText: 'Error' }); render();
      click('.retry-button');
      const retry = api('/api/accounts/employees'); expect(retry.request.params.get('page')).toBe('1');
      expect(retry.request.params.get('q')).toBe('Fall'); expect(retry.request.params.get('size')).toBe('5');
      retry.flush({ data: createAccountPage([TEST_ACCOUNT], 6, 1, 5) }); render(); expect(router.url).toBe(currentUrl);
      click('.clear-search'); await vi.advanceTimersByTimeAsync(0); render();
      const cleared = api('/api/accounts/employees'); expect(cleared.request.params.has('q')).toBe(false);
      expect(cleared.request.params.get('page')).toBe('0');
      cleared.flush({ data: createAccountPage([], 0, 0, 5) }); render();
      expect(root().querySelector('.empty-state')!.textContent).toContain('Keine internen Konten');
    } finally { vi.useRealTimers(); }
  });

  it('should apply a literal URL query once and cancel a draft on external navigation', async () => {
    await login('ADMIN'); await open('/accounts?q=A%26B%2B%25_&page=1&size=5');
    const pending = api('/api/accounts/employees'); expect(pending.request.params.get('q')).toBe('A&B+%_');
    await open('/accounts?q=Other&size=10'); expect(pending.cancelled).toBe(true);
    api('/api/accounts/employees').flush({ data: createAccountPage([TEST_ACCOUNT], 1, 0, 10) }); render();
    vi.useFakeTimers();
    try {
      search('Uncommitted'); await router.navigateByUrl('/accounts?q=Restored&size=5'); render();
      const restored = api('/api/accounts/employees'); expect(restored.request.params.get('q')).toBe('Restored');
      restored.flush({ data: createAccountPage([], 0, 0, 5) }); render();
      await vi.advanceTimersByTimeAsync(300); http.expectNone(req => req.url.includes('/accounts/'));
      expect(root().querySelector<HTMLInputElement>('#account-search')!.value).toBe('Restored');
      expect(root().querySelector('.empty-state')!.textContent).toContain('Keine Treffer');
    } finally { vi.useRealTimers(); }
  });

  it('should canonicalize duplicate or unsafe URL parameters without duplicate HTTP', async () => {
    await login('ADMIN'); await open('/accounts?q=One&q=Two&page=2147483648&size=1&tab=kept#section'); await settle();
    const request = api('/api/accounts/employees'); expect(request.request.params.has('q')).toBe(false);
    expect(request.request.params.get('page')).toBe('0'); expect(request.request.params.get('size')).toBe('20');
    request.flush({ data: createAccountPage([]) }); render();
    expect(router.parseUrl(router.url).queryParams).toEqual({ tab: 'kept' });
    expect(router.parseUrl(router.url).fragment).toBe('section');
  });

  it('should replace an unavailable filtered page with the final valid page', async () => {
    await login('ADMIN'); await open('/accounts?q=Fall&page=9&size=5');
    api('/api/accounts/employees').flush({ data: createAccountPage([], 6, 9, 5) }); await settle();
    const corrected = api('/api/accounts/employees'); expect(corrected.request.params.get('page')).toBe('1');
    corrected.flush({ data: createAccountPage([TEST_ACCOUNT], 6, 1, 5) }); render();
    expect(router.parseUrl(router.url).queryParams).toEqual({ q: 'Fall', page: '1', size: '5' });
    expect(root().querySelector('footer')!.textContent).toContain('Seite 2 von 2');
  });

  it('should cancel a pending search timer on logout without leaking a later request', async () => {
    await login('ADMIN'); await open('/accounts'); api('/api/accounts/employees').flush({ data: createAccountPage([TEST_ACCOUNT]) }); render();
    vi.useFakeTimers();
    try {
      search('Fall'); auth.logout(); await vi.advanceTimersByTimeAsync(300); render();
      expect(router.url).toBe('/login'); http.expectNone(req => req.url.includes('/accounts/'));
    } finally { vi.useRealTimers(); }
  });

  it.each([401, 403])('should preserve existing session behavior for filtered HTTP %s', async status => {
    await login('ADMIN'); await open('/accounts?q=Fall&page=1&size=5');
    api('/api/accounts/employees').flush({}, { status, statusText: 'Denied' }); await settle();
    expect(auth.isAuthenticated()).toBe(status === 403);
    expect(router.url).toBe(status === 401 ? '/login' : '/accounts?q=Fall&page=1&size=5');
  });

  function field(id: string, value: string): void {
    const input = root().querySelector<HTMLInputElement>(`#${id}`)!;
    input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); render();
  }
  function select(id: string, value: string): void {
    const input = root().querySelector<HTMLSelectElement>(`#${id}`)!;
    input.value = value; input.dispatchEvent(new Event('change', { bubbles: true })); render();
  }
  async function openCreation(): Promise<void> {
    await open('/accounts'); api('/api/accounts/employees').flush({ data: createAccountPage([]) }); render();
    root().querySelector<HTMLAnchorElement>('.create-account-link')!.click(); await settle();
    const candidates = api('/api/accounts/employees/candidates');
    candidates.flush({ data: { ...createAccountPage([]), content: [{ id: 81, firstName: 'Awa', lastName: 'Fall', phone: TEST_ACCOUNT.loginPhone }], numberOfElements: 1, totalElements: 1, totalPages: 1, empty: false } }); render();
    const option = root().querySelector<HTMLSelectElement>('#employeeId')!.options[1].value;
    select('employeeId', option);
  }
  it.each(['EMPLOYEE','MANAGER'] as const)('should create a %s account through the actual form and return to a fresh list', async role => {
    await login('ADMIN'); await openCreation(); expect(router.url).toBe('/accounts/create');
    select('role',role); field('password','CreateFixture123!'); field('confirmation','CreateFixture123!');
    root().querySelector('app-account-create form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); render();
    const create = api('/api/accounts/employees'); expect(create.request.method).toBe('POST');
    expect(create.request.body).toEqual({ employeeId: 81, role, password: 'CreateFixture123!' });
    expect(root().querySelector<HTMLInputElement>('#password')!.value).toBe('');
    create.flush({ data: { id: 101, employeeId: 81, role, loginPhone: TEST_ACCOUNT.loginPhone, accountType:'EMPLOYEE', accountStatus:'ACTIVE' } }); render();
    expect(root().querySelector('.success-panel')).not.toBeNull();
    root().querySelector<HTMLAnchorElement>('app-account-create a[href="/accounts"]')!.click(); await settle();
    const list = api('/api/accounts/employees'); list.flush({ data: createAccountPage([{ ...TEST_ACCOUNT, role }]) }); render();
    expect(root().querySelector('tbody')!.textContent).toContain(role==='EMPLOYEE'?'Mitarbeiter':'Manager'); expect(auth.isAuthenticated()).toBe(true);
  });
  it.each([401,403])('should preserve existing session semantics on create HTTP %s and clear passwords', async status => {
    await login('ADMIN'); await openCreation(); field('password','CreateFixture123!'); field('confirmation','CreateFixture123!');
    root().querySelector('app-account-create form')!.dispatchEvent(new Event('submit', { bubbles:true,cancelable:true })); render();
    api('/api/accounts/employees').flush({}, { status,statusText:'Denied' }); await settle();
    expect(auth.isAuthenticated()).toBe(status===403);
    if(status===401) expect(router.url).toBe('/login');
    else { expect(root().querySelector<HTMLInputElement>('#password')!.value).toBe(''); expect(root().querySelector('.create-error')).not.toBeNull(); }
    http.expectNone(req=>req.url.includes('/accounts/'));
  });
  it('should reject anonymous account creation navigation before loading candidates', async () => {
    await open('/accounts/create'); expect(router.url).toBe('/login'); http.expectNone(()=>true);
  });

  async function statusList(row = TEST_ACCOUNT): Promise<void> {
    await open('/accounts?q=Fall&page=1&size=5');
    api('/api/accounts/employees').flush({data:createAccountPage([row],6,1,5)});render();
    click('.change-status');select('account-status-target','BLOCKED');
  }
  it('should confirm a foreign status change and reload the same filtered page from the server',async()=>{
    await login('ADMIN');await statusList();const currentUrl=router.url;
    click('.confirm-status');const put=api('/api/accounts/101/status');
    expect(put.request.method).toBe('PUT');expect(put.request.body).toEqual({status:'BLOCKED'});
    expect(root().querySelector<HTMLSelectElement>('#account-page-size')!.disabled).toBe(true);
    put.flush(null);render();const fresh=api('/api/accounts/employees');
    expect(fresh.request.params.get('q')).toBe('Fall');expect(fresh.request.params.get('page')).toBe('1');expect(fresh.request.params.get('size')).toBe('5');
    expect(root().querySelector('table')).toBeNull();
    fresh.flush({data:createAccountPage([{...TEST_ACCOUNT,accountStatus:'BLOCKED',loginEnabled:false}],6,1,5)});render();
    expect(root().querySelector('.account-status')!.textContent).toBe('Gesperrt');expect(router.url).toBe(currentUrl);expect(auth.isAuthenticated()).toBe(true);
  });
  it.each([200,409])('should handle own account status result %s with correct session consequences',async status=>{
    await login('ADMIN');const id=auth.currentUser()!.accountId;
    await statusList({...TEST_ACCOUNT,id,employeeId:999,role:'ADMIN'});
    expect(root().querySelector('.self-status-notice')).not.toBeNull();click('.confirm-status');const put=api(`/api/accounts/${id}/status`);
    if(status===200)put.flush(null);else put.flush({message:'At least one enabled administrator must remain'},{status:409,statusText:'Conflict'});
    await settle();
    expect(auth.isAuthenticated()).toBe(status===409);
    expect(router.url).toBe(status===200?'/login':'/accounts?q=Fall&page=1&size=5');
    if(status===409)expect(root().querySelector('.status-error')!.textContent).toContain('Administrator muss erhalten bleiben');
    http.expectNone(req=>req.url.includes('/accounts/'));
  });
  it.each([401,403])('should use the actual interceptor for status HTTP %s',async status=>{
    await login('ADMIN');await statusList();click('.confirm-status');
    api('/api/accounts/101/status').flush({}, {status,statusText:'Denied'});await settle();
    expect(auth.isAuthenticated()).toBe(status===403);
    if(status===401)expect(router.url).toBe('/login');else expect(root().querySelector('.status-error')!.textContent).toContain('Keine Berechtigung');
    http.expectNone(req=>req.url.includes('/accounts/'));
  });
  it('should cancel a status write when the route context changes and ignore its old confirmation',async()=>{
    await login('ADMIN');await statusList();click('.confirm-status');const put=api('/api/accounts/101/status');
    await open('/accounts?q=Other&size=10');expect(put.cancelled).toBe(true);
    api('/api/accounts/employees').flush({data:createAccountPage([],0,0,10)});render();
    expect(root().querySelector('.status-confirmation')).toBeNull();expect(root().querySelector('.status-notice')).toBeNull();
  });
  it('should retain the confirmed-write notice if the subsequent GET fails and retry only the read',async()=>{
    await login('ADMIN');await statusList();click('.confirm-status');api('/api/accounts/101/status').flush(null);render();
    api('/api/accounts/employees').flush({}, {status:500,statusText:'Error'});render();
    expect(root().querySelector('.status-notice')!.textContent).toContain('gespeichert');expect(root().querySelector('.error-state')).not.toBeNull();
    click('.retry-button');const retry=api('/api/accounts/employees');expect(retry.request.params.get('page')).toBe('1');
    retry.flush({data:createAccountPage([{...TEST_ACCOUNT,accountStatus:'BLOCKED',loginEnabled:false}],6,1,5)});render();
    http.expectNone(req=>req.method==='PUT');
  });

  it.each(['EMPLOYEE','MANAGER'] as const)('should connect account creation, filtered status changes and a new %s session',async role=>{
    await login('ADMIN');await openCreation();select('role',role);
    field('password','IntegrationFixture123!');field('confirmation','IntegrationFixture123!');
    root().querySelector('app-account-create form')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));render();
    const create=api('/api/accounts/employees');expect(create.request.body).toEqual({employeeId:81,role,password:'IntegrationFixture123!'});
    create.flush({data:{id:101,employeeId:81,role,loginPhone:TEST_ACCOUNT.loginPhone,accountType:'EMPLOYEE',accountStatus:'ACTIVE'}});render();
    root().querySelector<HTMLAnchorElement>('app-account-create a[href="/accounts"]')!.click();await settle();
    api('/api/accounts/employees').flush({data:createAccountPage([{...TEST_ACCOUNT,role}])});render();
    vi.useFakeTimers();
    try {
      search('Fall');await vi.advanceTimersByTimeAsync(300);render();
      const found=api('/api/accounts/employees');expect(found.request.params.get('q')).toBe('Fall');
      found.flush({data:createAccountPage([{...TEST_ACCOUNT,role}])});render();
      select('account-page-size','5');await vi.advanceTimersByTimeAsync(0);render();
      api('/api/accounts/employees').flush({data:createAccountPage([{...TEST_ACCOUNT,role}],1,0,5)});render();
      const currentUrl=router.url;
      for(const status of ['BLOCKED','ACTIVE'] as const){
        click('.change-status');select('account-status-target',status);click('.confirm-status');
        const put=api('/api/accounts/101/status');expect(put.request.body).toEqual({status});put.flush(null);render();
        const fresh=api('/api/accounts/employees');expect(fresh.request.params.get('q')).toBe('Fall');
        expect(fresh.request.params.get('page')).toBe('0');expect(fresh.request.params.get('size')).toBe('5');
        fresh.flush({data:createAccountPage([{...TEST_ACCOUNT,role,accountStatus:status,loginEnabled:status==='ACTIVE'}],1,0,5)});render();
        expect(root().querySelector('.account-status')!.textContent).toBe(status==='ACTIVE'?'Aktiv':'Gesperrt');expect(router.url).toBe(currentUrl);
      }
    }finally{vi.useRealTimers();}
    auth.logout();await settle();await login(role,101,81);
    expect(auth.currentUser()?.accountId).toBe(101);expect(auth.currentUser()?.employeeId).toBe(81);
    expect(root().querySelector('nav a[href="/accounts"]')).toBeNull();
    for(const path of ['/accounts','/accounts/create']){await open(path);expect(router.url).toBe('/dashboard');}
    http.expectNone(req=>req.url.includes('/accounts'));
  });

  it('should recover a stale candidate conflict through an explicit empty selection refresh',async()=>{
    await login('ADMIN');await openCreation();field('password','IntegrationFixture123!');field('confirmation','IntegrationFixture123!');
    root().querySelector('app-account-create form')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));render();
    api('/api/accounts/employees').flush({}, {status:409,statusText:'Conflict'});render();
    expect(root().querySelector('.create-error')!.textContent).toContain('bereits ein Konto');
    expect(root().querySelector<HTMLInputElement>('#password')!.value).toBe('');
    http.expectNone(req=>req.url.includes('/accounts'));
    click('.reload-candidates');api('/api/accounts/employees/candidates').flush({data:createAccountPage([])});render();
    expect(root().querySelector('.empty-state')!.textContent).toContain('Keine aktiven Mitarbeiter ohne Konto');
    expect(root().querySelector('app-account-create form')).toBeNull();
  });

  it('should cancel an unacknowledged create on navigation and rely on a fresh list instead of showing success',async()=>{
    await login('ADMIN');await openCreation();field('password','IntegrationFixture123!');field('confirmation','IntegrationFixture123!');
    root().querySelector('app-account-create form')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));render();
    const pending=api('/api/accounts/employees');
    root().querySelector<HTMLAnchorElement>('app-account-create a[href="/accounts"]')!.click();await settle();
    expect(pending.cancelled).toBe(true);
    api('/api/accounts/employees').flush({data:createAccountPage([TEST_ACCOUNT])});render();
    expect(root().querySelector('app-account-create')).toBeNull();
    expect(root().querySelector('.success-panel')).toBeNull();expect(root().querySelector('tbody')!.textContent).toContain('Awa Fall');
    http.expectNone(req=>req.method==='POST');
  });
});
