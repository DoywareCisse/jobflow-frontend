import { readLeave } from '../../shared/ui/confirmation-testing';
import { ConfirmationService } from '../../shared/ui/confirmation.service';
import { of as confirmationResult } from 'rxjs';
import { ComponentFixture,TestBed } from '@angular/core/testing';
import { computed,signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController,provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach,beforeEach,describe,expect,it,vi } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { CurrentUser,UserRole } from '../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../core/auth/testing/auth.fixtures';
import { InvoicePayments } from './invoice-payments';
import { PaymentSubmissionService } from './payment-submission.service';
import { paymentEntry,paymentInvoice,paymentPage,paymentReceipt } from './payment.fixtures';
import { PaymentEntry } from './payment.models';
describe('InvoicePayments',()=>{
 let fixture:ComponentFixture<InvoicePayments>,http:HttpTestingController,version=1;const user=signal<CurrentUser|null>(null);
 const auth={currentUser:user.asReadonly(),role:computed(()=>user()?.role??null),isAuthenticated:computed(()=>!!user()),getSessionVersion:()=>version};
 beforeEach(()=>{version=1;user.set({...TEST_CURRENT_USER});vi.spyOn(ConfirmationService.prototype, 'confirm').mockReturnValue(confirmationResult(true));
  TestBed.configureTestingModule({imports:[InvoicePayments],providers:[provideRouter([]),provideHttpClient(),provideHttpClientTesting(),{provide:AuthService,useValue:auth}]});
  http=TestBed.inject(HttpTestingController);fixture=TestBed.createComponent(InvoicePayments);fixture.componentRef.setInput('invoice',paymentInvoice());render();
 });
 afterEach(()=>{try{fixture.destroy();http.verify();}finally{vi.restoreAllMocks();TestBed.resetTestingModule();}});
 const render=()=>{fixture.detectChanges();TestBed.tick();fixture.detectChanges();};
 const root=():HTMLElement=>fixture.nativeElement;
 const fill=(amount='100',method='CASH')=>fixture.componentInstance.form.setValue({amount,method,reference:''});
 const journal=(page=0)=>http.expectOne(req=>req.url==='/api/invoices/801/payments'&&req.method==='GET'&&req.params.get('page')===String(page));
 it('should offer explicit methods and exact full balance without loading the journal automatically',()=>{
  expect(root().querySelector('form')).not.toBeNull();http.expectNone(()=>true);
  expect(Array.from(root().querySelectorAll('option')).map(o=>o.value)).toEqual(['','CASH','ORANGE_MONEY','WAVE']);
  root().querySelector<HTMLButtonElement>('.full-balance')!.click();expect(fixture.componentInstance.form.controls.amount.value).toBe('1000,00');expect(fixture.componentInstance.form.dirty).toBe(true);
  fixture.componentInstance.form.controls.method.setValue('CASH');fixture.componentInstance.submit();
  const post=http.expectOne(req=>req.method==='POST');expect(JSON.parse(post.request.body).amount).toBe(1000);post.error(new ProgressEvent('error'));
 });
 it('should submit a confirmed partial amount once and retain the selected method and reference',()=>{
  fill('100,25','ORANGE_MONEY');fixture.componentInstance.form.controls.reference.setValue(' external-reference ');
  fixture.componentInstance.submit();const post=http.expectOne(req=>req.method==='POST');expect(JSON.parse(post.request.body)).toEqual({amount:100.25,method:'ORANGE_MONEY',reason:null,reference:'external-reference',expected:{total:1000,paid:0,revision:1,paymentVersion:0}});
  expect(ConfirmationService.prototype.confirm).toHaveBeenCalledWith(expect.stringContaining('100,25 f per Orange Money'));
  fixture.componentInstance.submit();http.expectNone(()=>true);post.error(new ProgressEvent('error'));render();expect(root().querySelector('form')).toBeNull();expect(root().querySelector('.replay-payment')).not.toBeNull();
 });
 it('should not send when confirmation is cancelled',()=>{
  fill();vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));fixture.componentInstance.submit();http.expectNone(()=>true);expect(fixture.componentInstance.form.controls.amount.value).toBe('100');
 });
 it.each(['0','-1','1001','1.001','1.000,00',''])('should reject invalid amount %s',amount=>{
  fill(amount);fixture.componentInstance.submit();render();expect(root().querySelector('[role=alert]')).not.toBeNull();expect(ConfirmationService.prototype.confirm).not.toHaveBeenCalled();http.expectNone(()=>true);
 });
 it('should validate method and reference before confirmation',()=>{
  fill('1','');fixture.componentInstance.submit();fill('1','CASH');fixture.componentInstance.form.controls.reference.setValue('x'.repeat(121));fixture.componentInstance.submit();http.expectNone(()=>true);expect(ConfirmationService.prototype.confirm).not.toHaveBeenCalled();
 });
 it.each(['cancelled','paid','legacy','blocked'])('should prevent direct entry for %s',mode=>{
  const bill=paymentInvoice();if(mode==='cancelled'){bill.cancelled=true;bill.balance=0;}if(mode==='paid'){bill.amountPaid=1000;bill.balance=0;bill.paid=true;}if(mode==='legacy')delete bill.paymentVersion;
  fixture.componentRef.setInput('invoice',bill);fixture.componentRef.setInput('blocked',mode==='blocked');render();fill();fixture.componentInstance.submit();expect(root().querySelector('form')).toBeNull();http.expectNone(()=>true);
 });
 it.each<UserRole>(['EMPLOYEE','ACCOUNTING','CUSTOMER'])('should prevent reads and writes for %s',role=>{
  user.set({...TEST_CURRENT_USER,role});render();fill();fixture.componentInstance.submit();fixture.componentInstance.openJournal();expect(root().querySelector('.payments')).toBeNull();http.expectNone(()=>true);
 });
 it('should abort submission when the session changes during confirmation',()=>{
  fill();vi.mocked(ConfirmationService.prototype.confirm).mockImplementation(()=>{version++;user.set({...TEST_CURRENT_USER,accountId:2});return confirmationResult(true);});fixture.componentInstance.submit();http.expectNone(()=>true);
 });
 it('should load a paginated journal and show historic methods and counterentry links',()=>{
  root().querySelector<HTMLButtonElement>('.open-journal')!.click();render();
  const first=Array.from({length:10},(_,i)=>({...paymentEntry(i+1),amount:1}));journal().flush({status:true,data:paymentPage(first,0,11)});render();
  root().querySelector<HTMLButtonElement>('.journal-next')!.click();render();
  const opening:PaymentEntry={...paymentEntry(11),kind:'OPENING_BALANCE',source:'MIGRATION',method:'UNSPECIFIED',actorAccountId:null};
  journal(1).flush({status:true,data:paymentPage([opening],1,11)});render();expect(root().textContent).toContain('Bestandsübernahme');expect(root().textContent).toContain('Nicht erfasst');expect(root().textContent).toContain('Historischer Erfasser unbekannt');
  root().querySelector<HTMLButtonElement>('.journal-previous')!.click();render();journal().flush({status:true,data:paymentPage(first,0,11)});render();
 });
 it('should display refunds and reversals with negative amounts and the original payment reference',()=>{
  fixture.componentInstance.openJournal();render();journal().flush({status:true,data:paymentPage([{...paymentEntry(2),kind:'REFUND',originalEntryId:1,reason:'Reclamation'}])});render();
  expect(root().textContent).toContain('Erstattung');expect(root().textContent).toContain('-100,00 f');expect(root().textContent).toContain('Bezug 1');
 });
 it('should show empty, error and explicit retry states without stale rows',()=>{
  fixture.componentInstance.openJournal();render();journal().flush({status:true,data:paymentPage()});render();expect(root().textContent).toContain('Noch keine Zahlungsbuchungen');
  fixture.componentInstance.refreshJournal();render();journal().flush({status:true,data:paymentPage([paymentEntry(1,999)])});render();expect(root().querySelector('table')).toBeNull();expect(root().textContent).toContain('nicht sicher geladen');
  fixture.componentInstance.refreshJournal();render();journal().flush({status:true,data:paymentPage([paymentEntry()])});render();expect(root().querySelector('table')).not.toBeNull();
 });
 it('should cancel old journal reads on invoice change and hide them immediately',()=>{
  fixture.componentInstance.openJournal();render();const old=journal();fixture.componentRef.setInput('invoice',paymentInvoice(802));render();expect(old.cancelled).toBe(true);
  http.expectOne(req=>req.url==='/api/invoices/802/payments').flush({status:true,data:paymentPage([paymentEntry(1,802)])});render();
 });
 it('should hide and cancel journal reads on logout',()=>{
  fixture.componentInstance.openJournal();render();const old=journal();version++;user.set(null);expect(fixture.componentInstance.journal()).toBeNull();render();expect(old.cancelled).toBe(true);
 });
 it('should cancel journal reads on destroy but retain an in-flight payment in the session service',()=>{
  fixture.componentInstance.openJournal();render();const old=journal();fill();fixture.componentInstance.submit();const post=http.expectOne(req=>req.method==='POST');fixture.destroy();expect(old.cancelled).toBe(true);expect(post.cancelled).toBe(false);
  post.error(new ProgressEvent('error'));expect(TestBed.inject(PaymentSubmissionService).state().phase).toBe('uncertain');
 });
 it('should link an unresolved payment after navigating to another invoice',()=>{
  fill();fixture.componentInstance.submit();http.expectOne(req=>req.method==='POST').error(new ProgressEvent('error'));
  fixture.componentRef.setInput('invoice',paymentInvoice(802));render();expect(root().querySelector('form')).toBeNull();expect(root().querySelector('.pending-invoice')?.getAttribute('href')).toBe('/invoices/801');
 });
 it('should refresh the last journal page after a verified payment',()=>{
  fill();fixture.componentInstance.submit();http.expectOne(req=>req.method==='POST').flush({status:true,data:paymentReceipt()});
  const fresh=paymentInvoice(801,100,1);http.expectOne('/api/invoices/801').flush({data:fresh});fixture.componentRef.setInput('invoice',fresh);render();
  journal().flush({status:true,data:paymentPage(Array.from({length:10},(_,i)=>paymentEntry(i+1)),0,11)});
  journal(1).flush({status:true,data:paymentPage([paymentEntry(11)],1,11)});render();expect(root().textContent).toContain('Seite 2 von 2');
  root().querySelector<HTMLButtonElement>('.new-payment')!.click();render();expect(root().querySelector('form')).not.toBeNull();expect(fixture.componentInstance.form.controls.amount.value).toBe('');
 });
 it('should confirm leaving dirty unsubmitted values and clear them on session identity change',()=>{
  fill();fixture.componentInstance.form.markAsDirty();vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));expect(readLeave(fixture.componentInstance.canLeave())).toBe(false);
  user.set({...TEST_CURRENT_USER});render();expect(fixture.componentInstance.form.controls.amount.value).toBe('');
 });
 it('should reject direct read and write actions after component destruction',()=>{
  fixture.destroy();fill();fixture.componentInstance.submit();fixture.componentInstance.openJournal();expect(fixture.componentInstance.canEnter()).toBe(false);http.expectNone(()=>true);
 });

});
