import { readLeave } from '../../../../shared/ui/confirmation-testing';
import { ConfirmationService } from '../../../../shared/ui/confirmation.service';
import { of as confirmationResult } from 'rxjs';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { storedFixture } from '../../testing/intake.fixtures';
import { IntakeRequest } from '../../models/intake.models';
import { AssignmentIntake } from './assignment-intake';
import { AuthService } from '../../../../core/auth/auth.service';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../../../core/auth/testing/auth.fixtures';
import { TEST_JOB, TEST_KG_JOB } from '../../../jobs/testing/job.fixtures';
import { TEST_CUSTOMER, createCustomerPage } from '../../../customers/testing/customer.fixtures';

describe('AssignmentIntake draft', () => {
  let fixture: ComponentFixture<AssignmentIntake>;
  let http: HttpTestingController;
  const user = signal<CurrentUser | null>(null); let version = 1;
  const auth = {currentUser: user.asReadonly(), role: computed(() => user()?.role ?? null),
    isAuthenticated: computed(() => user() !== null), getSessionVersion: () => version};
  beforeEach(() => {
    vi.useFakeTimers(); version = 1; user.set({...TEST_CURRENT_USER});
    vi.spyOn(ConfirmationService.prototype, 'confirm').mockReturnValue(confirmationResult(true));
    TestBed.configureTestingModule({imports: [AssignmentIntake], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), {provide: AuthService, useValue: auth}]});
    http = TestBed.inject(HttpTestingController); fixture = TestBed.createComponent(AssignmentIntake);
  });
  afterEach(() => {try {expect(http.match(r => r.method !== 'GET')).toHaveLength(0); fixture.destroy(); http.verify();} finally {vi.useRealTimers(); vi.restoreAllMocks(); TestBed.resetTestingModule();}});
  const root = (): HTMLElement => fixture.nativeElement;
  const render = () => {fixture.detectChanges(); TestBed.tick(); fixture.detectChanges();};
  const component = () => fixture.componentInstance;
  function load() {render(); http.expectOne('/api/jobs').flush({data: [{...TEST_JOB, illustrationKey: 'SHIRT'}, {...TEST_KG_JOB, illustrationKey: 'WASHING'}]}); render();}
  function input(id: string, value: string) {const field=root().querySelector<HTMLInputElement>('#'+id)!; field.value=value; field.dispatchEvent(new Event('input',{bubbles:true}));render();}
  function search(term='Awa') {component().setCustomerMode('existing'); render(); input('customerSearch',term);vi.advanceTimersByTime(300);render();return http.expectOne('/api/customers/search?q='+encodeURIComponent(term)+'&page=0&size=10');}

  it('filters the visual catalogue without dropping already selected positions',()=>{load();const selected=component().jobs()[0];component().addJob(selected);component().jobQuery.set(component().jobs()[1].name);render();expect(root().querySelectorAll('.job-card')).toHaveLength(1);expect(component().positions.length).toBe(1);expect(root().querySelector('.selected-table')!.textContent).toContain(selected.name);http.expectNone(()=>true);});
  it('increments whole pieces and never goes below one or accepts unsafe indices',()=>{load();component().addJob(component().jobs()[0]);component().adjustQuantity(0,1);expect(component().positions.at(0).controls.quantity.value).toBe('2');component().adjustQuantity(0,-1);component().adjustQuantity(0,-1);component().adjustQuantity(-1,1);component().adjustQuantity(99,1);expect(component().positions.at(0).controls.quantity.value).toBe('1');expect(component().positions.dirty).toBe(true);http.expectNone(()=>true);});
  it('leaves kg decimal entry unchanged by piece-only controls',()=>{load();component().addJob(component().jobs()[1]);component().positions.at(0).controls.quantity.setValue('1.125');component().adjustQuantity(0,1);expect(component().positions.at(0).controls.quantity.value).toBe('1.125');http.expectNone(()=>true);});
  it('does not alter quantities after session loss',()=>{load();component().addJob(component().jobs()[0]);user.set(null);component().adjustQuantity(0,1);expect(component().positions.at(0).controls.quantity.value).toBe('1');render();http.expectNone(()=>true);});
  it.each<UserRole>(['ADMIN','MANAGER'])('should show a read-only draft form for %s', role => {
    user.set({...TEST_CURRENT_USER,role});load();
    expect(root().querySelector('h1')!.textContent).toContain('Auftragsannahme');
    expect(root().textContent).toContain('Moussa Diop');
    expect(root().querySelectorAll('.job-card')).toHaveLength(2);
    expect(root().querySelector<HTMLImageElement>('.job-card img')!.getAttribute('src')).toContain('/shirt.webp');
    expect(root().querySelector('button[type=submit]')).toBeNull();
    expect(component().orderForm.controls.title.value).toBe('Wäscheauftrag');
  });
  it.each<UserRole | null>(['EMPLOYEE','ACCOUNTING','CUSTOMER',null])('should deny draft access and handlers for %s', role => {
    user.set(role ? {...TEST_CURRENT_USER,role} : null); render();component().addJob(TEST_JOB);component().searchCustomers('Awa');component().loadJobs();
    expect(root().querySelector('form')).toBeNull();http.expectNone(()=>true);
  });
  it('should refuse an ADMIN without an employee identity', () => {
    user.set({...TEST_CURRENT_USER,employeeId:null});render();
    expect(root().textContent).toContain('aktiven Mitarbeiter');http.expectNone(()=>true);
  });
  it('should edit new customer fields without sending customer or assignment writes', () => {
    load();input('firstName','Test');input('lastName','Kunde');input('customerPhone','709123456');
    expect(component().customerForm.valid).toBe(true);http.expectNone(()=>true);
    root().querySelector('form')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));http.expectNone(()=>true);
  });
  it('should debounce search and select an explicitly returned customer', () => {
    load(); component().setCustomerMode('existing');render();
    input('customerSearch','Aw');vi.advanceTimersByTime(200);input('customerSearch','Awa');vi.advanceTimersByTime(299);http.expectNone(r=>r.url.includes('/customers'));
    vi.advanceTimersByTime(1);render();http.expectOne('/api/customers/search?q=Awa&page=0&size=10').flush({data:createCustomerPage([TEST_CUSTOMER])});render();
    root().querySelector<HTMLButtonElement>('.customer-option')!.click();render();
    expect(root().querySelector('.selection')!.textContent).toContain('Awa Fall');
    expect(component().selectedCustomer()?.id).toBe(TEST_CUSTOMER.id);
    component().selectCustomer({...TEST_CUSTOMER,id:999});expect(component().selectedCustomer()?.id).toBe(TEST_CUSTOMER.id);
  });
  it('should not search on blank or one-character queries', () => {
    load();component().setCustomerMode('existing');component().searchCustomers('A');vi.advanceTimersByTime(500);http.expectNone(()=>true);
  });
  it('should cancel old searches and hide old choices when the query changes', () => {
    load();const old=search();input('customerSearch','Binta');expect(old.cancelled).toBe(true);
    expect(component().customerPage()).toBeNull();vi.advanceTimersByTime(300);render();
    http.expectOne('/api/customers/search?q=Binta&page=0&size=10').flush({data:createCustomerPage([])});render();
    expect(root().textContent).toContain('Keine passenden Kunden');
  });
  it('should page through customer results without limiting selection to the first page', () => {
    load();search().flush({data:{...createCustomerPage([TEST_CUSTOMER],25),size:10,totalPages:3,last:false}});render();
    component().customerPageMove(1);vi.advanceTimersByTime(0);render();
    http.expectOne('/api/customers/search?q=Awa&page=1&size=10').flush({data:{...createCustomerPage([{...TEST_CUSTOMER,id:82}]),number:1,totalPages:3,first:false,last:false}});render();
    root().querySelector<HTMLButtonElement>('.customer-option')!.click();expect(component().selectedCustomer()?.id).toBe(82);
  });
  it('should show search errors and retry deliberately', () => {
    load();search().flush({}, {status:500,statusText:'Error'});render();expect(component().customerError()).toContain('Kunden');http.expectNone(()=>true);
    component().retryCustomers();vi.advanceTimersByTime(0);render();http.expectOne('/api/customers/search?q=Awa&page=0&size=10').flush({data:createCustomerPage([])});render();expect(component().customerError()).toBeNull();
  });
  it('should confirm and discard customer drafts when changing customer type', () => {
    load();input('firstName','Unsaved');vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));component().setCustomerMode('existing');expect(component().customerMode()).toBe('new');
    vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(true));component().setCustomerMode('existing');render();expect(component().customerForm.controls.firstName.value).toBe('');expect(root().querySelector('#firstName')).toBeNull();
  });
  it('should add once, edit quantity and remove a selected job through DOM controls', () => {
    load();root().querySelector<HTMLButtonElement>('.job-choice')!.click();render();component().addJob(component().jobs()[0]);expect(component().positions.length).toBe(1);
    input('quantity-'+TEST_JOB.id,'3');expect(component().positions.at(0).controls.quantity.valid).toBe(true);
    root().querySelector<HTMLButtonElement>('.position .remove-position')!.click();render();expect(component().positions.length).toBe(0);
  });
  it.each(['0','-1','1.5','1000000000','1e3'])('should reject invalid piece quantities %s', value => {
    load();component().addJob(component().jobs()[0]);component().positions.at(0).controls.quantity.setValue(value);render();expect(component().positions.at(0).invalid).toBe(true);
  });
  it.each(['0.001','2.345','999999999.999'])('should accept supported kg quantities %s', value => {
    load();component().addJob(component().jobs()[1]);component().positions.at(0).controls.quantity.setValue(value);expect(component().positions.at(0).valid).toBe(true);
  });
  it('should reject four decimal places for kg', () => {load();component().addJob(component().jobs()[1]);component().positions.at(0).controls.quantity.setValue('1.2345');expect(component().positions.at(0).invalid).toBe(true);});
  it('should never add unreturned or invalid catalogue jobs', () => {load();component().addJob({...TEST_JOB,id:999});expect(component().positions.length).toBe(0);});
  it('should confirm before refreshing and discarding selected positions', () => {
    load();component().addJob(component().jobs()[0]);vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));component().loadJobs();http.expectNone(()=>true);expect(component().positions.length).toBe(1);
    vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(true));component().loadJobs();http.expectOne('/api/jobs').flush({data:[]});render();expect(component().positions.length).toBe(0);expect(root().textContent).toContain('Keine Leistungen vorhanden');
  });
  it('should show a catalogue error and support retry without duplicate loads', () => {
    render();const pending=http.expectOne('/api/jobs');component().loadJobs();http.expectNone(()=>true);pending.flush({}, {status:500,statusText:'Error'});render();
    component().loadJobs();http.expectOne('/api/jobs').flush({data:[]});render();expect(component().jobsError()).toBeNull();
  });
  it('should hide and clear drafts after a session change and reject stale catalogue results', () => {
    render();const old=http.expectOne('/api/jobs');component().customerForm.controls.firstName.setValue('Private');version++;user.set({...TEST_CURRENT_USER,accountId:88});
    old.flush({data:[TEST_JOB]});expect(component().jobs()).toEqual([]);render();http.expectOne('/api/jobs').flush({data:[]});render();expect(component().customerForm.controls.firstName.value).toBe('');
  });
  it('should cancel requests and clear the form after logout without a confirmation trap', () => {
    load();const request=search();version++;user.set(null);expect(readLeave(component().canLeave())).toBe(true);render();expect(request.cancelled).toBe(true);expect(root().querySelector('form')).toBeNull();expect(component().selectedCustomer()).toBeNull();
  });
  it('should protect dirty navigation but allow leaving a clean draft', () => {
    load();expect(readLeave(component().canLeave())).toBe(true);input('orderTitle','Other');vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));expect(readLeave(component().canLeave())).toBe(false);
    vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(true));expect(readLeave(component().canLeave())).toBe(true);
  });
  it('should cancel catalogue loading on destroy', () => {render();const pending=http.expectOne('/api/jobs');fixture.destroy();expect(pending.cancelled).toBe(true);});

  function validNewDraft() {load();input('firstName','Test');input('lastName','Kunde');input('customerPhone','709123456');component().addJob(component().jobs()[0]);render();}
  function openReview() {root().querySelector<HTMLButtonElement>('.review-button')!.click();render();}
  it('should show accessible validation errors and never open an invalid review', () => {
    load();openReview();expect(root().querySelector('#validation-summary')!.textContent).toContain('Vorname');expect(root().querySelector('#validation-summary')!.textContent).toContain('Mindestens eine Leistung');
    expect(root().querySelector('#firstName')!.getAttribute('aria-invalid')).toBe('true');expect(root().querySelector('.review-panel')).toBeNull();http.expectNone(()=>true);
  });
  it('should preview, review and return without saving or losing entered values', () => {
    validNewDraft();input('quantity-'+TEST_JOB.id,'2');
    const priority=root().querySelector<HTMLSelectElement>('#intakePriority')!;priority.value='EXPRESS';priority.dispatchEvent(new Event('change',{bubbles:true}));render();
    root().querySelector<HTMLInputElement>('#intakePaid')!.click();render();
    expect(root().querySelector('.price-preview')!.textContent).toContain('1.500,00 f');openReview();
    const panel=root().querySelector('.review-panel')!;expect(panel.textContent).toContain('Test Kunde');expect(panel.textContent).toContain('+221709123456');expect(panel.textContent).toContain('EXPRESS');expect(panel.textContent).toContain('1.500,00 f');
    expect(root().querySelector('form')).toBeNull();expect(component().review()?.balance).toBe(0n);expect(root().querySelector('button[type=submit]')).toBeNull();
    http.expectNone(()=>true);root().querySelector<HTMLButtonElement>('.back-to-edit')!.click();render();
    expect(root().querySelector<HTMLInputElement>('#firstName')!.value).toBe('Test');expect(component().positions.at(0).controls.quantity.value).toBe(2);expect(component().optionsForm.controls.paid.value).toBe(true);
  });
  it.each([
    ['firstName',' '],['firstName','x'.repeat(256)],['lastName','X'],['lastName','x'.repeat(256)],['phone','+221709123456'],['email','invalid'],['address','x'.repeat(256)]
  ] as const)('should reject invalid customer field %s in review', (field,value) => {
    validNewDraft();component().customerForm.controls[field].setValue(value);openReview();expect(component().review()).toBeNull();expect(root().querySelector('#validation-summary')).not.toBeNull();
  });
  it('should reject missing/oversized order text and invalid quantities', () => {
    validNewDraft();component().orderForm.controls.title.setValue(' ');openReview();expect(component().review()).toBeNull();
    component().orderForm.controls.title.setValue('x'.repeat(256));openReview();expect(component().review()).toBeNull();
    component().orderForm.controls.title.setValue('Valid');component().orderForm.controls.description.setValue('x'.repeat(2001));openReview();expect(component().review()).toBeNull();
    component().orderForm.controls.description.setValue('');component().positions.at(0).controls.quantity.setValue('1.5');openReview();expect(component().review()).toBeNull();
  });
  it('should require explicit selection of a current existing customer', () => {
    load();search().flush({data:createCustomerPage([TEST_CUSTOMER])});render();component().addJob(component().jobs()[0]);openReview();expect(component().review()).toBeNull();
    root().querySelector<HTMLButtonElement>('.customer-option')!.click();render();openReview();expect(component().review()?.customer.id).toBe(TEST_CUSTOMER.id);expect(root().querySelector('.review-panel')!.textContent).toContain('Awa Fall');
  });
  it('should normalize optional customer data in the read-only review only', () => {
    validNewDraft();component().customerForm.patchValue({firstName:' Test ',email:' TEST@EXAMPLE.COM ',address:' '});render();openReview();
    expect(component().review()?.customer).toMatchObject({firstName:'Test',email:'test@example.com',address:null});expect(component().customerForm.controls.firstName.value).toBe(' Test ');
  });
  it('should invalidate a snapshot when fields change programmatically and recompute after back', () => {
    validNewDraft();openReview();expect(component().review()).not.toBeNull();component().orderForm.controls.title.setValue('Changed');expect(component().review()).toBeNull();render();
    openReview();expect(component().review()?.title).toBe('Changed');component().backToEditing();component().positions.at(0).controls.quantity.setValue('3');render();openReview();expect(component().review()?.total).toBe(150000n);
  });
  it('should hide and reset review, payment and priority after an identity change', () => {
    validNewDraft();component().optionsForm.setValue({priority:'EXPRESS',paid:true});openReview();expect(component().review()).not.toBeNull();
    version++;user.set({...TEST_CURRENT_USER,accountId:90});expect(component().review()).toBeNull();render();http.expectOne('/api/jobs').flush({data:[TEST_JOB]});render();expect(component().optionsForm.getRawValue()).toEqual({priority:'NORMAL',paid:false});expect(component().positions.length).toBe(0);
  });
  it('should block an overflowing catalogue preview and allow recovery with smaller quantity', () => {
    render();http.expectOne('/api/jobs').flush({data:[{...TEST_JOB,unitPrice:9999999999.99}]});render();input('firstName','Test');input('lastName','Kunde');input('customerPhone','709123456');component().addJob(component().jobs()[0]);
    component().positions.at(0).controls.quantity.setValue('2');openReview();expect(component().review()).toBeNull();expect(root().querySelector('#validation-summary')!.textContent).toContain('Grenze');
    component().positions.at(0).controls.quantity.setValue('1');openReview();expect(component().review()?.total).toBe(999999999999n);
  });
  it('should protect navigation when only payment or priority is changed', () => {
    load();root().querySelector<HTMLInputElement>('#intakePaid')!.click();render();vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));expect(readLeave(component().canLeave())).toBe(false);
  });
  it('should never issue a write from repeated review requests or review navigation', () => {
    validNewDraft();component().openReview();component().openReview();render();component().backToEditing();component().openReview();render();http.expectNone(()=>true);
    expect(root().querySelector('.review-panel')!.textContent).toContain('noch keine erfolgreiche Speicherung bestätigt');
  });
  it('should ignore new-customer validation when a current existing customer is selected', () => {
    load();search().flush({data:createCustomerPage([TEST_CUSTOMER])});render();root().querySelector<HTMLButtonElement>('.customer-option')!.click();component().addJob(component().jobs()[0]);render();
    expect(component().customerForm.invalid).toBe(true);expect(component().canReview()).toBe(true);openReview();expect(component().review()?.customer.id).toBe(TEST_CUSTOMER.id);
  });
  it('should block unsupported priority and non-boolean payment states', () => {
    validNewDraft();component().optionsForm.controls.priority.setValue('INVALID' as 'NORMAL');openReview();expect(component().review()).toBeNull();
    component().optionsForm.controls.priority.setValue('NORMAL');component().optionsForm.controls.paid.setValue('yes' as unknown as boolean);openReview();expect(component().review()).toBeNull();
  });
  it('should leave review inaccessible after role loss and clear payment choices', () => {
    validNewDraft();component().optionsForm.setValue({priority:'EXPRESS',paid:true});openReview();user.set({...TEST_CURRENT_USER,role:'EMPLOYEE'});expect(component().review()).toBeNull();render();
    expect(root().querySelector('.review-panel')).toBeNull();expect(component().optionsForm.controls.paid.value).toBe(false);http.expectNone(()=>true);
  });
  function confirmIntake() {
    root().querySelector<HTMLButtonElement>('.save-intake')!.click();render();
    return http.expectOne('/api/assignments');
  }
  it('should save only after confirmation and show authoritative receipt amounts', () => {
    validNewDraft();openReview();http.expectNone('/api/assignments');
    const pending=confirmIntake();
    root().querySelector<HTMLButtonElement>('.save-intake')!.click();http.expectNone('/api/assignments');
    expect(root().querySelector<HTMLButtonElement>('.back-to-edit')!.disabled).toBe(true);
    const request=JSON.parse(pending.request.body) as IntakeRequest;
    expect(request.newCustomer).toMatchObject({firstName:'Test',phone:'709123456'});
    pending.flush({data:storedFixture(request,600)});render();
    expect(root().querySelector('.saved-panel')!.textContent).toContain('INV-SYNTHETIC-ACCEPTANCE');
    expect(root().querySelector('.saved-panel')!.textContent).toContain('600,00 f');
    expect(root().querySelector('.review-panel')).toBeNull();expect(readLeave(component().canLeave())).toBe(true);
  });
  it('should freeze uncertain submissions and replay the same bytes and key deliberately', () => {
    validNewDraft();openReview();const first=confirmIntake();
    const body=first.request.body;const key=first.request.headers.get('Idempotency-Key');
    first.flush({}, {status:503,statusText:'Unavailable'});render();
    component().backToEditing();render();expect(root().querySelector('form')).toBeNull();
    root().querySelector<HTMLButtonElement>('.retry-intake')!.click();render();
    const retry=http.expectOne('/api/assignments');expect(retry.request.body).toBe(body);
    expect(retry.request.headers.get('Idempotency-Key')).toBe(key);
    retry.flush({data:storedFixture(JSON.parse(body))});render();expect(root().querySelector('.saved-panel')).not.toBeNull();
  });
  it('should return to the unchanged editable draft after a known rejection', () => {
    validNewDraft();openReview();const pending=confirmIntake();pending.flush({}, {status:409,statusText:'Conflict'});render();
    root().querySelector<HTMLButtonElement>('.back-to-edit')!.click();render();
    expect(root().querySelector<HTMLInputElement>('#firstName')!.value).toBe('Test');
    expect(component().positions.length).toBe(1);http.expectNone('/api/assignments');
  });
  it('should retain a pending command across component destruction without a second POST', () => {
    validNewDraft();openReview();const pending=confirmIntake();fixture.destroy();
    expect(pending.cancelled).toBe(false);
    fixture=TestBed.createComponent(AssignmentIntake);render();http.expectNone(()=>true);
    pending.flush({data:storedFixture(JSON.parse(pending.request.body))});render();
    expect(root().querySelector('.saved-panel')).not.toBeNull();
    root().querySelector<HTMLButtonElement>('.new-intake')!.click();render();
    http.expectOne('/api/jobs').flush({data:[TEST_JOB]});render();
    expect(root().querySelector<HTMLInputElement>('#firstName')!.value).toBe('');
  });

});
