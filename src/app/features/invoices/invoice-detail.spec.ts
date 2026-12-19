import { readLeave } from '../../shared/ui/confirmation-testing';
import { ConfirmationService } from '../../shared/ui/confirmation.service';
import { of as confirmationResult } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { BehaviorSubject } from 'rxjs';
import { afterEach,beforeEach,describe,expect,it,vi } from 'vitest';
import { InvoiceDetailPage } from './invoice-detail';
import { validInvoice } from './invoice.service';
import { invoiceFixture } from './invoice.fixtures';
import { AuthService } from '../../core/auth/auth.service';
import { CurrentUser,UserRole } from '../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../core/auth/testing/auth.fixtures';
describe('InvoiceDetailPage',()=>{
 let fixture:ComponentFixture<InvoiceDetailPage>,http:HttpTestingController,params:BehaviorSubject<ReturnType<typeof convertToParamMap>>;
 let version=1;const user=signal<CurrentUser|null>(null);
 const auth={currentUser:user.asReadonly(),role:computed(()=>user()?.role??null),isAuthenticated:computed(()=>!!user()),getSessionVersion:()=>version};
 beforeEach(()=>{vi.spyOn(ConfirmationService.prototype, 'confirm').mockReturnValue(confirmationResult(true));version=1;user.set({...TEST_CURRENT_USER});params=new BehaviorSubject(convertToParamMap({id:'801'}));
 TestBed.configureTestingModule({imports:[InvoiceDetailPage],providers:[provideRouter([]),provideHttpClient(),provideHttpClientTesting(),{provide:AuthService,useValue:auth},{provide:ActivatedRoute,useValue:{paramMap:params,queryParamMap:new BehaviorSubject(convertToParamMap({}))}}]});
 http=TestBed.inject(HttpTestingController);fixture=TestBed.createComponent(InvoiceDetailPage);});
 afterEach(()=>{try{fixture.destroy();http.verify();}finally{vi.restoreAllMocks();TestBed.resetTestingModule();}});
 const render=()=>{fixture.detectChanges();TestBed.tick();fixture.detectChanges();};
 const root=():HTMLElement=>fixture.nativeElement;
 function load(){render();const req=http.expectOne('/api/invoices/801');expect(req.request.method).toBe('GET');return req;}
 it('should display a validated price reduction without reopening paid debt',()=>{
 const bill={...invoiceFixture(),amountReduction:200,paymentVersion:2,amountTotal:800,amountPaid:800,balance:0,paid:true};
 expect(validInvoice(bill,bill.id)).toBe(true);load().flush({data:bill});render();
 expect(root().textContent).toContain('Preisreduzierung');expect(root().textContent).toContain('800,00');
 });
 it.each([-1,1001,null,'200'])('should reject an invalid reduction %s',amountReduction=>{
 const bill={...invoiceFixture(),amountReduction};expect(validInvoice(bill,bill.id)).toBe(false);
 });
 it('should reject a reduction that does not reconcile the total',()=>{
 const bill={...invoiceFixture(),amountReduction:200};expect(validInvoice(bill,bill.id)).toBe(false);
 });
 it('should show fresh invoice snapshots and allow a different accepting employee',()=>{
 load().flush({data:invoiceFixture()});render();expect(root().textContent).toContain('INV-SYNTHETIC-DETAIL');expect(root().textContent).toContain('Other Employee');
 expect(root().textContent).toContain('1.000,00 f');expect(root().textContent).toContain('13.12.2026');expect(root().querySelector('a[href="/assignments/create"]')!.getAttribute('href')).toBe('/assignments/create');http.expectNone(()=>true);
 });
 it.each(['paid','partial','cancelled','free'] as const)('should show the correct %s state',mode=>{
 const req=load(),bill=invoiceFixture();
 if(mode==='paid'){bill.paid=true;bill.amountPaid=1000;bill.balance=0;}
 if(mode==='partial'){bill.amountPaid=300;bill.balance=700;}
 if(mode==='cancelled'){bill.cancelled=true;bill.balance=0;}
 if(mode==='free'){bill.lines[0].unitPrice=0;bill.lines[0].lineTotal=0;bill.subtotal=0;bill.amountTotal=0;bill.balance=0;bill.paid=true;}
 req.flush({data:bill});render();expect(root().querySelector('.payment-status')!.textContent).toBe(mode==='cancelled'?'Storniert':mode==='partial'?'Teilweise bezahlt':'Bezahlt');
 });
 it.each(['0','-1','1.2','1e3',' 801','9007199254740992','abc',''])('should reject route id %s without HTTP',id=>{
 params.next(convertToParamMap({id}));render();expect(root().textContent).toContain('Ungültige Rechnungs-ID');http.expectNone(()=>true);
 });
 it('should cancel old requests when the reused route changes and hide old data immediately',()=>{
 const first=load();params.next(convertToParamMap({id:'802'}));expect(first.cancelled).toBe(true);render();const second=http.expectOne('/api/invoices/802');second.flush({data:invoiceFixture(802)});render();
 params.next(convertToParamMap({id:'803'}));render();expect(root().textContent).not.toContain('INV-SYNTHETIC-DETAIL');http.expectOne('/api/invoices/803').flush({data:invoiceFixture(803)});render();
 });
 it('should reject an unrelated receipt and retry only after an explicit click',()=>{
 load().flush({data:invoiceFixture(999)});render();expect(root().querySelector('article')).toBeNull();http.expectNone(()=>true);
 root().querySelector<HTMLButtonElement>('button')!.click();render();http.expectOne('/api/invoices/801').flush({data:invoiceFixture()});render();expect(root().querySelector('article')).not.toBeNull();
 });
 it.each([403,404,500])('should handle HTTP %s without stale data',status=>{
 load().flush({}, {status,statusText:'Failure'});render();expect(root().querySelector('[role=alert]')).not.toBeNull();expect(root().querySelector('article')).toBeNull();expect(!!root().querySelector('button')).toBe(status===500);http.expectNone(()=>true);
 });
 it('should hide data on session identity change before loading the new session',()=>{
 load().flush({data:invoiceFixture()});render();version++;user.set({...TEST_CURRENT_USER,accountId:99});expect(fixture.componentInstance.invoice()).toBeNull();render();http.expectOne('/api/invoices/801').flush({data:invoiceFixture()});render();
 });
 it('should cancel and hide data after logout',()=>{const req=load();version++;user.set(null);expect(fixture.componentInstance.invoice()).toBeNull();render();expect(req.cancelled).toBe(true);http.expectNone(()=>true);});
 it.each<UserRole>(['CUSTOMER'])('should deny component reads for %s',role=>{user.set({...TEST_CURRENT_USER,role});render();expect(root().textContent).toContain('Keine Berechtigung');fixture.componentInstance.retry();http.expectNone(()=>true);});
 it('should cancel on component destruction',()=>{const req=load();fixture.destroy();expect(req.cancelled).toBe(true);});

 it('should display due date and a German payment timestamp',()=>{const req=load(),bill=invoiceFixture();bill.paidAt='2026-12-14T08:09:37.123';req.flush({data:bill});render();expect(root().textContent).toContain('17.12.2026');expect(root().textContent).toContain('14.12.2026 08:09');expect(root().textContent).not.toContain('T08:09');});
 it('should require confirmation and send only the next workflow status once',()=>{
 load().flush({data:invoiceFixture()});render();vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));root().querySelector<HTMLButtonElement>('.change-status')!.click();http.expectNone(()=>true);
 vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(true));root().querySelector<HTMLButtonElement>('.change-status')!.click();render();
 const patch=http.expectOne('/api/assignments/701/status');expect(patch.request.method).toBe('PATCH');expect(patch.request.body).toEqual({status:'IN_PROGRESS'});fixture.componentInstance.changeStatus();http.expectNone(()=>true);
 patch.flush({data:{id:701,status:'IN_PROGRESS'}});const bill=invoiceFixture();bill.assignmentStatus='IN_PROGRESS';http.expectOne('/api/invoices/801').flush({data:bill});render();expect(root().querySelector('.assignment-status')!.textContent).toBe('In Bearbeitung');
 });
 it('should confirm collection of completed work without altering payment',()=>{
 const bill=invoiceFixture();bill.assignmentStatus='COMPLETED';load().flush({data:bill});render();root().querySelector<HTMLButtonElement>('.change-status')!.click();render();const patch=http.expectOne('/api/assignments/701/status');expect(patch.request.body).toEqual({status:'COLLECTED'});patch.flush({data:{id:701,status:'COLLECTED'}});bill.assignmentStatus='COLLECTED';http.expectOne('/api/invoices/801').flush({data:bill});render();expect(root().querySelector('.assignment-status')!.textContent).toBe('Abgeholt');expect(root().querySelector('.payment-status')!.textContent).toBe('Offen');expect(root().querySelector('.change-status')).toBeNull();
 });
 it('should not offer any further action on cancelled or collected work',()=>{
 const bill=invoiceFixture();bill.cancelled=true;bill.balance=0;bill.assignmentStatus='CANCELLED';load().flush({data:bill});render();expect(root().querySelector('.change-status')).toBeNull();fixture.componentInstance.changeStatus();http.expectNone(()=>true);
 });
 it('should resolve uncertain writes by GET only, without replaying the PATCH',()=>{
 load().flush({data:invoiceFixture()});render();fixture.componentInstance.changeStatus();render();http.expectOne('/api/assignments/701/status').error(new ProgressEvent('error'));render();expect(root().querySelector('.change-status')).toBeNull();http.expectNone(()=>true);
 root().querySelector<HTMLButtonElement>('.verify-status')!.click();const bill=invoiceFixture();bill.assignmentStatus='IN_PROGRESS';http.expectOne('/api/invoices/801').flush({data:bill});render();expect(root().textContent).toContain('Auftragsstatus bestätigt');http.expectNone(()=>true);
 });
 it('should retain an unresolved result when a fresh read still shows the original status',()=>{
 load().flush({data:invoiceFixture()});render();fixture.componentInstance.changeStatus();http.expectOne('/api/assignments/701/status').error(new ProgressEvent('error'));fixture.componentInstance.verifyStatus();http.expectOne('/api/invoices/801').flush({data:invoiceFixture()});render();expect(root().querySelector('.change-status')).toBeNull();expect(root().querySelector('.verify-status')).not.toBeNull();http.expectNone(()=>true);
 });
 it('should reload after a known rejection without claiming success',()=>{
 load().flush({data:invoiceFixture()});render();fixture.componentInstance.changeStatus();http.expectOne('/api/assignments/701/status').flush({}, {status:403,statusText:'Forbidden'});render();expect(root().textContent).toContain('abgelehnt');fixture.componentInstance.verifyStatus();http.expectOne('/api/invoices/801').flush({data:invoiceFixture()});render();expect(root().querySelector('.change-status')).not.toBeNull();http.expectNone(()=>true);
 });
 it('should hide and cancel pending status changes on logout without trapping navigation',()=>{
 load().flush({data:invoiceFixture()});render();fixture.componentInstance.changeStatus();const patch=http.expectOne('/api/assignments/701/status');version++;user.set(null);expect(fixture.componentInstance.action()).toBeNull();expect(readLeave(fixture.componentInstance.canLeave())).toBe(true);render();expect(patch.cancelled).toBe(true);
 });

 it('should preserve a known rejection when its verification GET fails and recover on another read',()=>{
 load().flush({data:invoiceFixture()});render();fixture.componentInstance.changeStatus();http.expectOne('/api/assignments/701/status').flush({}, {status:403,statusText:'Forbidden'});
 fixture.componentInstance.verifyStatus();http.expectOne('/api/invoices/801').flush({}, {status:500,statusText:'Error'});render();expect(fixture.componentInstance.action()?.phase).toBe('rejected');
 fixture.componentInstance.verifyStatus();http.expectOne('/api/invoices/801').flush({data:invoiceFixture()});render();expect(root().querySelector('.change-status')).not.toBeNull();http.expectNone(()=>true);
 });
});
describe('Invoice read contract',()=>{
 it('should allow snapshots with optional legacy null fields and later partial payment',()=>{const bill=invoiceFixture();bill.employeeId=null;bill.employeeName=null;bill.invoiceDate=null;bill.amountPaid=200;bill.balance=800;expect(validInvoice(bill,801)).toBe(true);});
 it.each(['amount','line','balance','date','paid','currency'] as const)('should reject invalid %s',field=>{const bill=invoiceFixture();
 switch(field){case'amount':bill.amountTotal=-1;break;case'line':bill.lines[0].lineTotal=1;break;case'balance':bill.balance=0;break;case'date':bill.invoiceDate='2026-02-31';break;case'paid':bill.paid=true;break;case'currency':bill.currency='EUR' as 'FCFA';break;}
 expect(validInvoice(bill,801)).toBe(false);});
});
