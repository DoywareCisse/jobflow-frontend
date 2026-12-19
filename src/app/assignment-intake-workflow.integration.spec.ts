import { ConfirmationService } from './shared/ui/confirmation.service';
import { of as confirmationResult } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AssignmentStatus } from './features/invoices/invoice.models';
import { InvoicePdfService } from './features/invoices/invoice-pdf.service';
import { invoiceFixture, invoicePageFixture } from './features/invoices/invoice.fixtures';
import { storedFixture } from './features/assignments/testing/intake.fixtures';
import { App } from './app';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { authInterceptor } from './core/auth/auth-interceptor';
import { UserRole } from './core/auth/auth.models';
import { TEST_CURRENT_USER } from './core/auth/testing/auth.fixtures';
import { TEST_CUSTOMER, createCustomerPage } from './features/customers/testing/customer.fixtures';
import { TEST_JOB, TEST_KG_JOB } from './features/jobs/testing/job.fixtures';

// Real application, guards, auth, interceptor and catalogue service; simulated HTTP transport.
describe('Assignment intake workflow integration', () => {
  let urlCreate:PropertyDescriptor|undefined,urlRevoke:PropertyDescriptor|undefined;
  let fixture: ComponentFixture<App>;
  let router: Router;
  let http: HttpTestingController;
  let auth: AuthService;
  beforeEach(async () => {
    vi.spyOn(ConfirmationService.prototype, 'confirm').mockReturnValue(confirmationResult(true));urlCreate=Object.getOwnPropertyDescriptor(URL,'createObjectURL');urlRevoke=Object.getOwnPropertyDescriptor(URL,'revokeObjectURL');Object.defineProperty(URL,'createObjectURL',{configurable:true,value:vi.fn().mockReturnValue('blob:http://localhost/test-pdf')});Object.defineProperty(URL,'revokeObjectURL',{configurable:true,value:vi.fn()});
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes),
      provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(),{provide:InvoicePdfService,useValue:{create:()=>Promise.resolve(new File(['%PDF-1.7'],'test.pdf',{type:'application/pdf'}))}}] });
    router = TestBed.inject(Router); http = TestBed.inject(HttpTestingController); auth = TestBed.inject(AuthService);
    fixture = TestBed.createComponent(App); await open('/login');
  });
  afterEach(() => { try { http.verify(); } finally { vi.restoreAllMocks(); TestBed.resetTestingModule();for(const [key,descriptor] of [['createObjectURL',urlCreate],['revokeObjectURL',urlRevoke]] as const){if(descriptor)Object.defineProperty(URL,key,descriptor);else Reflect.deleteProperty(URL,key);} } });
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

  it.each<UserRole>(['ADMIN', 'MANAGER'])('should navigate to the read-only list as %s with the authenticated API contract', async role => {
    await login(role);
    root().querySelector<HTMLAnchorElement>('nav a[href="/assignments/create"]')!.click(); await settle();
    expect(router.url).toBe('/assignments/create');
    const request = api('/api/jobs');
    expect(request.request.method).toBe('GET');
    expect(request.request.params.keys()).toEqual([]);
    request.flush({ data: [TEST_JOB, TEST_KG_JOB] }); render();
    expect(root().querySelector('app-assignment-intake .job-grid')!.textContent).toContain(TEST_JOB.name);
    expect(root().querySelector('app-assignment-intake form')).not.toBeNull();
    expect(root().querySelector('app-assignment-intake button[type=submit]')).toBeNull();
    expect(root().querySelector('app-assignment-intake a')).toBeNull();
    expect(root().querySelector('nav a[href="/assignments/create"]')!.getAttribute('aria-current')).toBe('page');
    http.expectNone(req => req.url.includes('/jobs'));
  });
  it.each<UserRole>(['EMPLOYEE', 'ACCOUNTING', 'CUSTOMER'])('should hide navigation and reject catalogue navigation for %s before HTTP', async role => {
    await login(role);
    expect(root().querySelector('nav a[href="/assignments/create"]')).toBeNull();
    await open('/assignments/create');
    expect(router.url).toBe('/dashboard');
    expect(root().querySelector('app-assignment-intake')).toBeNull();
    http.expectNone(req => req.url.includes('/jobs'));
  });
  it('should reject anonymous catalogue navigation without a request', async () => {
    await open('/assignments/create'); expect(router.url).toBe('/login'); http.expectNone(() => true);
  });
  it.each([401, 403])('should apply existing session semantics to catalogue HTTP %s', async status => {
    await login('ADMIN'); await open('/assignments/create');
    api('/api/jobs').flush({}, { status, statusText: 'Denied' }); await settle();
    expect(auth.isAuthenticated()).toBe(status !== 401);
    expect(router.url).toBe(status === 401 ? '/login' : '/assignments/create');
    if (status === 403) expect(root().querySelector('app-assignment-intake [role="alert"]')!.textContent).toContain('Keine Berechtigung');
    expect(root().querySelector('tbody')).toBeNull(); http.expectNone(req => req.url.includes('/jobs'));
  });
  it('should cancel a pending list when navigating away', async () => {
    await login('ADMIN'); await open('/assignments/create'); const pending = api('/api/jobs');
    await open('/dashboard'); expect(pending.cancelled).toBe(true);
    http.expectNone(req => req.url.includes('/jobs'));
  });
  it('should cancel a pending list after logout and protect subsequent navigation', async () => {
    await login('ADMIN'); await open('/assignments/create'); const pending = api('/api/jobs');
    root().querySelector<HTMLButtonElement>('header .logout-button')!.click(); http.expectOne('/api/auth/logout').flush(null); await settle();
    expect(pending.cancelled).toBe(true); expect(router.url).toBe('/login');
    await open('/assignments/create'); expect(router.url).toBe('/login'); http.expectNone(() => true);
  });
  it('should reload the catalogue when returning through the menu', async () => {
    await login('MANAGER');
    root().querySelector<HTMLAnchorElement>('nav a[href="/assignments/create"]')!.click(); await settle();
    api('/api/jobs').flush({ data: [TEST_JOB] }); render();
    await open('/dashboard');
    root().querySelector<HTMLAnchorElement>('nav a[href="/assignments/create"]')!.click(); await settle();
    expect(root().querySelector('tbody')).toBeNull();
    api('/api/jobs').flush({ data: [{ ...TEST_JOB, unitPrice: 750 }] }); render();
    expect(root().querySelector('.job-grid')!.textContent).toContain('750,00 f');
  });
  it('should recover through the retry button without any catalogue mutation', async () => {
    await login('MANAGER'); await open('/assignments/create');
    api('/api/jobs').flush({}, { status: 500, statusText: 'Error' }); await settle();
    http.expectNone(req => req.url === '/api/jobs');
    root().querySelector<HTMLButtonElement>('.retry-button')!.click(); render();
    const request = api('/api/jobs'); expect(request.request.method).toBe('GET');
    request.flush({ data: [] }); render();
    expect(root().querySelector('app-assignment-intake')!.textContent).toContain('Keine Leistungen vorhanden');
    http.expectNone(req => req.method !== 'GET');
  });
  it('should confirm dirty navigation and never submit the draft', async () => {
    await login('ADMIN'); await open('/assignments/create'); api('/api/jobs').flush({data:[TEST_JOB]}); render();
    const field=root().querySelector<HTMLInputElement>('#firstName')!;field.value='Draft';field.dispatchEvent(new Event('input',{bubbles:true}));render();
    vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));await open('/dashboard');expect(router.url).toBe('/assignments/create');
    root().querySelector('form')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    http.expectNone(req=>req.url.includes('/assignments') || req.url.includes('/customers'));
    vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(true));await open('/dashboard');expect(router.url).toBe('/dashboard');
  });
  it('should discard a dirty draft on logout without blocking session termination', async () => {
    await login('ADMIN'); await open('/assignments/create');api('/api/jobs').flush({data:[TEST_JOB]});render();
    const field=root().querySelector<HTMLInputElement>('#firstName')!;field.value='Draft';field.dispatchEvent(new Event('input',{bubbles:true}));render();
    vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));root().querySelector<HTMLButtonElement>('header .logout-button')!.click(); http.expectOne('/api/auth/logout').flush(null);await settle();
    expect(router.url).toBe('/login');expect(ConfirmationService.prototype.confirm).not.toHaveBeenCalled();
  });
  function enter(id: string, value: string): void {
    const field=root().querySelector<HTMLInputElement>('#'+id)!;field.value=value;field.dispatchEvent(new Event('input',{bubbles:true}));render();
  }
  function fillNewCustomer(): void {enter('firstName','Review');enter('lastName','Customer');enter('customerPhone','709123456');}
  it('should review a complete draft and return to editing without any protected writes', async () => {
    await login('MANAGER');await open('/assignments/create');api('/api/jobs').flush({data:[TEST_JOB]});render();fillNewCustomer();
    root().querySelector<HTMLButtonElement>('.job-choice')!.click();render();enter('quantity-'+TEST_JOB.id,'2');
    root().querySelector<HTMLButtonElement>('.review-button')!.click();render();expect(root().querySelector('.review-panel')!.textContent).toContain('1.000,00 f');expect(root().querySelector('.review-panel')!.textContent).toContain('Review Customer');
    root().querySelector<HTMLButtonElement>('.back-to-edit')!.click();render();expect(root().querySelector<HTMLInputElement>('#firstName')!.value).toBe('Review');
    const priority=root().querySelector<HTMLSelectElement>('#intakePriority')!;priority.value='EXPRESS';priority.dispatchEvent(new Event('change',{bubbles:true}));render();root().querySelector<HTMLInputElement>('#intakePaid')!.click();render();
    root().querySelector<HTMLButtonElement>('.review-button')!.click();render();expect(root().querySelector('.review-panel')!.textContent).toContain('1.500,00 f');expect(root().querySelector('.review-panel')!.textContent).toContain('vollständig bezahlt');
    http.expectNone(req=>req.url.includes('/api/assignments') || req.url.includes('/api/customers') || (req.url.includes('/api/jobs') && req.method!=='GET'));
  });
  it('should present validation errors instead of sending an incomplete draft', async () => {
    await login('ADMIN');await open('/assignments/create');api('/api/jobs').flush({data:[TEST_JOB]});render();
    root().querySelector<HTMLButtonElement>('.review-button')!.click();render();expect(root().querySelector('#validation-summary')!.textContent).toContain('Telefon');expect(root().querySelector('.review-panel')).toBeNull();http.expectNone(()=>true);
  });
  it('should review an existing customer through authenticated search without creating another customer', async () => {
    await login('ADMIN');await open('/assignments/create');api('/api/jobs').flush({data:[TEST_JOB]});render();
    root().querySelectorAll<HTMLInputElement>('input[name=customerMode]')[1].click();render();enter('customerSearch','Awa');await new Promise(resolve=>setTimeout(resolve,350));render();
    const search=api('/api/customers/search');expect(search.request.params.get('q')).toBe('Awa');search.flush({data:createCustomerPage([TEST_CUSTOMER])});render();
    root().querySelector<HTMLButtonElement>('.customer-option')!.click();root().querySelector<HTMLButtonElement>('.job-choice')!.click();render();root().querySelector<HTMLButtonElement>('.review-button')!.click();render();
    expect(root().querySelector('.review-panel')!.textContent).toContain('Awa Fall');expect(root().querySelector('.review-panel')!.textContent).toContain('Bestehender Kunde');http.expectNone(()=>true);
  });
  it('should allow logout from a dirty review without a confirmation trap', async () => {
    await login('ADMIN');await open('/assignments/create');api('/api/jobs').flush({data:[TEST_JOB]});render();fillNewCustomer();root().querySelector<HTMLButtonElement>('.job-choice')!.click();render();root().querySelector<HTMLButtonElement>('.review-button')!.click();render();
    vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));root().querySelector<HTMLButtonElement>('header .logout-button')!.click(); http.expectOne('/api/auth/logout').flush(null);await settle();expect(router.url).toBe('/login');expect(root().querySelector('.review-panel')).toBeNull();expect(ConfirmationService.prototype.confirm).not.toHaveBeenCalled();http.expectNone(()=>true);
  });
  async function submitNewIntake() {
    await login('MANAGER');await open('/assignments/create');api('/api/jobs').flush({data:[TEST_JOB]});render();
    fillNewCustomer();root().querySelector<HTMLButtonElement>('.job-choice')!.click();render();
    root().querySelector<HTMLButtonElement>('.review-button')!.click();render();
    root().querySelector<HTMLButtonElement>('.save-intake')!.click();render();
    return api('/api/assignments');
  }
  it('should retain a confirmed command across real router navigation and show its receipt on return', async () => {
    const pending=await submitNewIntake();expect(pending.request.method).toBe('POST');
    expect(pending.request.headers.get('Idempotency-Key')).toMatch(/^[0-9a-f-]{36}$/);
    await open('/dashboard');expect(pending.cancelled).toBe(false);
    pending.flush({data:storedFixture(JSON.parse(pending.request.body))});render();
    await open('/assignments/create');http.expectNone(()=>true);
    expect(root().querySelector('.saved-panel')!.textContent).toContain('INV-SYNTHETIC-ACCEPTANCE');
  });
  it('should terminate an expired saving session without a false success or navigation trap', async () => {
    const pending=await submitNewIntake();vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));
    pending.flush({}, {status:401,statusText:'Unauthorized'});await settle();
    expect(auth.isAuthenticated()).toBe(false);expect(router.url).toBe('/login');
    expect(root().querySelector('.saved-panel')).toBeNull();expect(ConfirmationService.prototype.confirm).not.toHaveBeenCalled();
    http.expectNone(()=>true);
  });
  it('should retain authentication after a forbidden intake and permit correction', async () => {
    const pending=await submitNewIntake();pending.flush({}, {status:403,statusText:'Forbidden'});await settle();
    expect(auth.isAuthenticated()).toBe(true);expect(router.url).toBe('/assignments/create');
    expect(root().querySelector('.saved-panel')).toBeNull();
    root().querySelector<HTMLButtonElement>('.back-to-edit')!.click();render();
    expect(root().querySelector<HTMLInputElement>('#firstName')!.value).toBe('Review');http.expectNone(()=>true);
  });

  it('should preserve an uncertain command across navigation and replay only identical bytes and key', async () => {
    const first=await submitNewIntake();const body=first.request.body;const key=first.request.headers.get('Idempotency-Key');
    first.error(new ProgressEvent('error'));render();http.expectNone(()=>true);
    vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));await open('/dashboard');expect(router.url).toBe('/assignments/create');
    vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(true));await open('/dashboard');await open('/assignments/create');
    http.expectNone(()=>true);expect(root().querySelector<HTMLButtonElement>('.back-to-edit')!.disabled).toBe(true);
    expect(root().querySelector('.new-intake')).toBeNull();
    root().querySelector<HTMLButtonElement>('.retry-intake')!.click();render();const retry=api('/api/assignments');
    expect(retry.request.body).toBe(body);expect(retry.request.headers.get('Idempotency-Key')).toBe(key);
    retry.flush({data:storedFixture(JSON.parse(body))});render();
    expect(root().querySelector('.saved-panel')).not.toBeNull();http.expectNone(()=>true);
  });
  it('should submit an existing customer with EXPRESS full payment using one atomic request', async () => {
    await login('ADMIN');await open('/assignments/create');api('/api/jobs').flush({data:[TEST_JOB]});render();
    root().querySelectorAll<HTMLInputElement>('input[name=customerMode]')[1].click();render();enter('customerSearch','Awa');
    await new Promise(resolve=>setTimeout(resolve,350));render();api('/api/customers/search').flush({data:createCustomerPage([TEST_CUSTOMER])});render();
    root().querySelector<HTMLButtonElement>('.customer-option')!.click();root().querySelector<HTMLButtonElement>('.job-choice')!.click();render();
    enter('quantity-'+TEST_JOB.id,'2');const priority=root().querySelector<HTMLSelectElement>('#intakePriority')!;
    priority.value='EXPRESS';priority.dispatchEvent(new Event('change',{bubbles:true}));root().querySelector<HTMLInputElement>('#intakePaid')!.click();render();
    root().querySelector<HTMLButtonElement>('.review-button')!.click();render();http.expectNone(()=>true);
    root().querySelector<HTMLButtonElement>('.save-intake')!.click();render();const pending=api('/api/assignments');const body=JSON.parse(pending.request.body);
    expect(body).toEqual({title:'Wäscheauftrag',description:null,acceptedByEmployeeId:42,priority:'EXPRESS',paid:true,customerId:TEST_CUSTOMER.id,jobs:[{jobId:TEST_JOB.id,quantity:2}]});
    const receipt=storedFixture(body);receipt.dueDate='2026-12-13';pending.flush({data:receipt});render();
    expect(root().querySelector('.saved-panel')!.textContent).toContain('1.500,00 f');
    expect(root().querySelector('.saved-panel')!.textContent).toContain('13.12.2026');
    expect(root().querySelector('.saved-panel')!.textContent).toContain('0,00 f');http.expectNone(()=>true);
  });
  it('should cancel an outstanding command on logout and begin a new session without old data', async () => {
    const pending=await submitNewIntake();vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));
    root().querySelector<HTMLButtonElement>('header .logout-button')!.click(); http.expectOne('/api/auth/logout').flush(null);await settle();
    expect(pending.cancelled).toBe(true);expect(router.url).toBe('/login');expect(ConfirmationService.prototype.confirm).not.toHaveBeenCalled();
    await login('MANAGER');await open('/assignments/create');api('/api/jobs').flush({data:[TEST_JOB]});render();
    expect(root().querySelector('.saved-panel')).toBeNull();expect(root().querySelector('.review-panel')).toBeNull();
    expect(root().querySelector<HTMLInputElement>('#firstName')!.value).toBe('');http.expectNone(()=>true);
  });

  it('should open a fresh invoice from saved intake and return without another submission', async () => {
    const pending=await submitNewIntake();pending.flush({data:storedFixture(JSON.parse(pending.request.body))});render();
    const link=root().querySelector<HTMLAnchorElement>('.view-invoice')!;expect(link.getAttribute('href')).toBe('/invoices/801');link.click();await settle();
    expect(router.url).toBe('/invoices/801');const request=api('/api/invoices/801');expect(request.request.method).toBe('GET');
    const bill=invoiceFixture();bill.amountPaid=200;bill.balance=800;request.flush({data:bill});render();
    expect(root().querySelector('.payment-status')!.textContent).toBe('Teilweise bezahlt');
    root().querySelector<HTMLAnchorElement>('app-invoice-detail a[href="/assignments/create"]')!.click();await settle();
    expect(router.url).toBe('/assignments/create');expect(root().querySelector('.saved-panel')).not.toBeNull();http.expectNone(()=>true);
  });
  it.each<UserRole>(['CUSTOMER'])('should deny invoice route for %s without an invoice request',async role=>{
    await login(role);await open('/invoices/801');expect(router.url).toBe('/dashboard');http.expectNone(()=>true);
  });
  it('should protect direct invoice navigation before login',async()=>{await open('/invoices/801');expect(router.url).toBe('/login');http.expectNone(()=>true);});
  it('should logout on expired invoice access without displaying previous data',async()=>{
    await login('ADMIN');await open('/invoices/801');api('/api/invoices/801').flush({}, {status:401,statusText:'Unauthorized'});await settle();
    expect(router.url).toBe('/login');expect(auth.isAuthenticated()).toBe(false);expect(root().querySelector('app-invoice-detail')).toBeNull();http.expectNone(()=>true);
  });

  it.each<UserRole>(['ADMIN','MANAGER'])('should open invoices from the menu as %s and preserve the list page after reading a detail',async role=>{
    await login(role);const menu=root().querySelector<HTMLAnchorElement>('nav a[href="/invoices"]')!;expect(menu).not.toBeNull();menu.click();await settle();
    const first=api('/api/invoices');expect(first.request.params.get('page')).toBe('0');expect(first.request.params.get('size')).toBe('10');first.flush({data:invoicePageFixture()});render();
    root().querySelector<HTMLButtonElement>('.next-page')!.click();await settle();expect(router.url).toBe('/invoices?page=1');
    const next=api('/api/invoices');expect(next.request.params.get('page')).toBe('1');next.flush({data:invoicePageFixture(1)});render();
    root().querySelector<HTMLAnchorElement>('.invoice-link')!.click();await settle();expect(router.url).toBe('/invoices/811?listPage=1');
    api('/api/invoices/811').flush({data:invoiceFixture(811)});render();root().querySelector<HTMLAnchorElement>('.back-to-invoices')!.click();await settle();
    expect(router.url).toBe('/invoices?page=1');const returned=api('/api/invoices');expect(returned.request.params.get('page')).toBe('1');returned.flush({data:invoicePageFixture(1)});render();http.expectNone(()=>true);
  });
  it.each<UserRole>(['CUSTOMER'])('should hide invoice menu and deny list access for %s',async role=>{
    await login(role);expect(root().querySelector('nav a[href="/invoices"]')).toBeNull();await open('/invoices');expect(router.url).toBe('/dashboard');http.expectNone(()=>true);
  });
  it('should protect the invoice list before login',async()=>{await open('/invoices');expect(router.url).toBe('/login');http.expectNone(()=>true);});
  it('should cancel an invoice list request when navigating away',async()=>{
    await login('ADMIN');await open('/invoices');const pending=api('/api/invoices');await open('/dashboard');expect(pending.cancelled).toBe(true);http.expectNone(()=>true);
  });
  it('should expire an invoice list session without retaining rows',async()=>{
    await login('MANAGER');await open('/invoices');api('/api/invoices').flush({}, {status:401,statusText:'Unauthorized'});await settle();expect(router.url).toBe('/login');expect(root().querySelector('app-invoice-list')).toBeNull();http.expectNone(()=>true);
  });

  it('should collect completed work from its invoice using the existing status API and fresh verification',async()=>{
    await login('ADMIN');await open('/invoices/801');const bill=invoiceFixture();bill.assignmentStatus='COMPLETED';bill.paidAt='2026-12-14T08:15:45';api('/api/invoices/801').flush({data:bill});render();
    expect(root().textContent).toContain('14.12.2026 08:15');expect(root().textContent).toContain('17.12.2026');
    root().querySelector<HTMLButtonElement>('.change-status')!.click();render();const patch=api('/api/assignments/701/status');expect(patch.request.method).toBe('PATCH');expect(patch.request.body).toEqual({status:'COLLECTED'});
    patch.flush({data:{id:701,status:'COLLECTED'}});bill.assignmentStatus='COLLECTED';api('/api/invoices/801').flush({data:bill});render();
    expect(root().querySelector('.assignment-status')!.textContent).toBe('Abgeholt');expect(root().querySelector('.payment-status')!.textContent).toBe('Offen');expect(root().querySelector('.change-status')).toBeNull();http.expectNone(()=>true);
  });

  it('should prioritize digital customer output with services and creator, and print only after paper fallback',async()=>{
    const print=vi.spyOn(window,'open').mockReturnValue(null);await login('MANAGER');await open('/invoices/801');const bill=invoiceFixture();bill.assignmentStatus='COMPLETED';bill.customerEmail='customer@example.com';api('/api/invoices/801').flush({data:bill});render();
    expect(root().querySelector('.email-draft')).not.toBeNull();expect(root().querySelector('.whatsapp-draft')).not.toBeNull();expect(root().querySelector('.print-invoice')).toBeNull();
    root().querySelector<HTMLButtonElement>('.ready-message')!.click();render();const text=root().querySelector<HTMLTextAreaElement>('#customer-message')!.value;expect(text).toContain('abholbereit');expect(text).toContain('Other Employee');expect(text).toContain('2 Stück Hemd');expect(text).not.toContain('localhost');
    root().querySelector<HTMLButtonElement>('.prepare-pdf')!.click();await settle();expect(root().querySelector('.download-pdf')).not.toBeNull();root().querySelector<HTMLButtonElement>('.paper-fallback')!.click();render();root().querySelector<HTMLButtonElement>('.print-invoice')!.click();expect(print).toHaveBeenCalledTimes(1);http.expectNone(()=>true);
  });
  it('should suppress customer messages while a status mutation is unresolved and restore them after verification',async()=>{
    await login('ADMIN');await open('/invoices/801');const bill=invoiceFixture();bill.assignmentStatus='COMPLETED';api('/api/invoices/801').flush({data:bill});render();expect(root().querySelector('app-invoice-delivery')).not.toBeNull();
    root().querySelector<HTMLButtonElement>('.change-status')!.click();render();expect(root().querySelector('app-invoice-delivery')).toBeNull();api('/api/assignments/701/status').error(new ProgressEvent('error'));render();expect(root().querySelector('app-invoice-delivery')).toBeNull();
    root().querySelector<HTMLButtonElement>('.verify-status')!.click();bill.assignmentStatus='COLLECTED';api('/api/invoices/801').flush({data:bill});render();expect(root().querySelector('app-invoice-delivery')).not.toBeNull();expect(root().querySelector('.ready-message')).toBeNull();http.expectNone(()=>true);
  });

  it.each<UserRole>(['ADMIN','MANAGER'])('should complete intake and document output with ADMIN-only status changes as %s',async role=>{
    await login(role);await open('/assignments/create');api('/api/jobs').flush({data:[TEST_JOB]});render();
    fillNewCustomer();root().querySelector<HTMLButtonElement>('.job-choice')!.click();render();
    root().querySelector<HTMLButtonElement>('.review-button')!.click();render();http.expectNone(()=>true);
    root().querySelector<HTMLButtonElement>('.save-intake')!.click();render();const intake=api('/api/assignments');
    const receipt=storedFixture(JSON.parse(intake.request.body));receipt.dueDate='2026-12-17';intake.flush({data:receipt});render();
    root().querySelector<HTMLAnchorElement>('.view-invoice')!.click();await settle();
    let bill={...invoiceFixture(receipt.invoice.id),...receipt.invoice,dueDate:receipt.dueDate,assignmentStatus:'OPEN' as AssignmentStatus,employeeName:'Moussa Diop'};
    api('/api/invoices/'+bill.id).flush({data:bill});render();
    expect(root().querySelector('.payment-status')!.textContent).toBe('Offen');expect(root().querySelector('.ready-message')).toBeNull();
    const originalPayment={paid:bill.paid,amountPaid:bill.amountPaid,balance:bill.balance};
    async function advance(status:AssignmentStatus){
      if(role==='ADMIN'){
        root().querySelector<HTMLButtonElement>('.change-status')!.click();render();expect(root().querySelector('app-invoice-delivery')).toBeNull();
        const patch=api('/api/assignments/'+bill.assignmentId+'/status');expect(patch.request.method).toBe('PATCH');expect(patch.request.body).toEqual({status});
        patch.flush({data:{id:bill.assignmentId,status}});bill={...bill,assignmentStatus:status};api('/api/invoices/'+bill.id).flush({data:bill});render();
      }else{
        expect(root().querySelector('.change-status')).toBeNull();http.expectNone(req=>req.method==='PATCH');
        // A later read observes work progressed by an administrator, without a MANAGER mutation.
        await open('/dashboard');await open('/invoices/'+bill.id);bill={...bill,assignmentStatus:status};api('/api/invoices/'+bill.id).flush({data:bill});render();
        http.expectNone(req=>req.method!=='GET');
      }
      expect({paid:bill.paid,amountPaid:bill.amountPaid,balance:bill.balance}).toEqual(originalPayment);
    }
    await advance('IN_PROGRESS');expect(root().querySelector('.ready-message')).toBeNull();await advance('COMPLETED');
    root().querySelector<HTMLButtonElement>('.ready-message')!.click();render();
    const message=root().querySelector<HTMLTextAreaElement>('#customer-message')!.value;
    expect(message).toContain('Ihr Auftrag ist abholbereit');expect(message).toContain('Moussa Diop');expect(message).toContain('500,00 f');expect(message).not.toContain('localhost');
    const create=vi.spyOn(TestBed.inject(InvoicePdfService),'create');
    root().querySelector<HTMLButtonElement>('.prepare-pdf')!.click();await settle();
    expect(create).toHaveBeenLastCalledWith(expect.objectContaining({id:bill.id,assignmentStatus:'COMPLETED',amountPaid:0,balance:500}),'bon80',expect.any(AbortSignal));
    const revokeCalls=vi.mocked(URL.revokeObjectURL).mock.calls.length;
    const format=root().querySelector<HTMLSelectElement>('#receipt-format')!;format.value='a6';format.dispatchEvent(new Event('change',{bubbles:true}));render();
    expect(root().querySelector('.download-pdf')).toBeNull();expect(vi.mocked(URL.revokeObjectURL).mock.calls.length).toBeGreaterThan(revokeCalls);
    root().querySelector<HTMLButtonElement>('.prepare-pdf')!.click();await settle();
    expect(create).toHaveBeenLastCalledWith(expect.objectContaining({id:bill.id,balance:500}),'a6',expect.any(AbortSignal));
    expect(root().querySelector('.download-pdf')).not.toBeNull();expect(root().querySelector('.print-invoice')).toBeNull();
    const openPdf=vi.spyOn(window,'open').mockReturnValue(null);root().querySelector<HTMLButtonElement>('.paper-fallback')!.click();render();root().querySelector<HTMLButtonElement>('.print-invoice')!.click();expect(openPdf).toHaveBeenCalledWith('blob:http://localhost/test-pdf','_blank','noopener,noreferrer');
    await advance('COLLECTED');expect(root().querySelector('.ready-message')).toBeNull();expect(root().querySelector('.change-status')).toBeNull();expect(root().querySelector('.download-pdf')).toBeNull();
    root().querySelector<HTMLAnchorElement>('.back-to-invoices')!.click();await settle();const page=invoicePageFixture(0,1);page.content=[bill];api('/api/invoices').flush({data:page});render();expect(root().querySelector('.assignment-status')!.textContent).toBe('Abgeholt');
    root().querySelector<HTMLButtonElement>('header .logout-button')!.click(); http.expectOne('/api/auth/logout').flush(null);await settle();expect(router.url).toBe('/login');
    await login(role);await open('/invoices/'+bill.id);api('/api/invoices/'+bill.id).flush({data:bill});render();
    expect(root().querySelector('.download-pdf')).toBeNull();expect(root().querySelector('.ready-message')).toBeNull();expect(create).toHaveBeenCalledTimes(2);http.expectNone(()=>true);
  });

});
