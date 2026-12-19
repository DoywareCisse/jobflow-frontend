import { readLeave } from '../../shared/ui/confirmation-testing';
import { ConfirmationService } from '../../shared/ui/confirmation.service';
import { of as confirmationResult } from 'rxjs';
import { I18nService } from '../../core/i18n/i18n.service';
import { ComponentFixture,TestBed } from '@angular/core/testing';
import { computed,signal } from '@angular/core';
import { ActivatedRoute,convertToParamMap,provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController,provideHttpClientTesting } from '@angular/common/http/testing';
import { BehaviorSubject } from 'rxjs';
import { afterEach,beforeEach,describe,expect,it,vi } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { CurrentUser } from '../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../core/auth/testing/auth.fixtures';
import { InvoiceDetailPage } from './invoice-detail';
import { InvoicePayments } from './invoice-payments';
import { InvoiceDelivery } from './invoice-delivery';
import { InvoicePdfService } from './invoice-pdf.service';
import { PaymentSubmissionService } from './payment-submission.service';
import { paymentEntry,paymentInvoice,paymentPage,paymentReceipt } from './payment.fixtures';
describe('Invoice payment integration',()=>{
 let fixture:ComponentFixture<InvoiceDetailPage>,http:HttpTestingController,params:BehaviorSubject<ReturnType<typeof convertToParamMap>>,version=1;
 const user=signal<CurrentUser|null>(null),create=vi.fn();let createDescriptor:PropertyDescriptor|undefined,revokeDescriptor:PropertyDescriptor|undefined;
 const auth={currentUser:user.asReadonly(),role:computed(()=>user()?.role??null),isAuthenticated:computed(()=>!!user()),getSessionVersion:()=>version};
 beforeEach(()=>{version=1;user.set({...TEST_CURRENT_USER});params=new BehaviorSubject(convertToParamMap({id:'801'}));vi.spyOn(ConfirmationService.prototype, 'confirm').mockReturnValue(confirmationResult(true));
  createDescriptor=Object.getOwnPropertyDescriptor(URL,'createObjectURL');revokeDescriptor=Object.getOwnPropertyDescriptor(URL,'revokeObjectURL');
  Object.defineProperty(URL,'createObjectURL',{configurable:true,value:vi.fn(()=> 'blob:http://localhost/mock-payment-pdf')});Object.defineProperty(URL,'revokeObjectURL',{configurable:true,value:vi.fn()});
  create.mockReset().mockResolvedValue(new File(['%PDF-mock'],'mock.pdf',{type:'application/pdf'}));
  TestBed.configureTestingModule({imports:[InvoiceDetailPage],providers:[provideRouter([]),provideHttpClient(),provideHttpClientTesting(),{provide:AuthService,useValue:auth},
   {provide:InvoicePdfService,useValue:{create}},{provide:ActivatedRoute,useValue:{paramMap:params,queryParamMap:new BehaviorSubject(convertToParamMap({}))}}]});
  http=TestBed.inject(HttpTestingController);fixture=TestBed.createComponent(InvoiceDetailPage);render();http.expectOne('/api/invoices/801').flush({data:paymentInvoice()});render();
 });
 afterEach(()=>{try{fixture.destroy();http.verify();}finally{vi.restoreAllMocks();TestBed.resetTestingModule();
  if(createDescriptor)Object.defineProperty(URL,'createObjectURL',createDescriptor);else Reflect.deleteProperty(URL,'createObjectURL');
  if(revokeDescriptor)Object.defineProperty(URL,'revokeObjectURL',revokeDescriptor);else Reflect.deleteProperty(URL,'revokeObjectURL');
 }});
 const render=()=>{fixture.detectChanges();TestBed.tick();fixture.detectChanges();};
 const root=():HTMLElement=>fixture.nativeElement;
 const panel=()=>fixture.debugElement.query(By.directive(InvoicePayments)).componentInstance as InvoicePayments;
 function pay(){panel().form.setValue({amount:'100',method:'CASH',reference:''});panel().submit();return http.expectOne(req=>req.method==='POST'&&req.url==='/api/invoices/801/payments');}
 function flushJournal(){render();http.expectOne(req=>req.method==='GET'&&req.url==='/api/invoices/801/payments').flush({status:true,data:paymentPage([paymentEntry()])});render();}
 it('keeps a frozen uncertain payment unchanged across language switches',async()=>{
  const language=TestBed.inject(I18nService);await language.loadDocuments();language.setLanguage('fr');render();panel().form.setValue({amount:'100,50',method:'WAVE',reference:'Synthetic reference'});panel().submit();const post=http.expectOne(req=>req.method==='POST');const body=post.request.body,key=post.request.headers.get('Idempotency-Key');expect(JSON.parse(body)).toMatchObject({amount:100.5,method:'WAVE',reference:'Synthetic reference'});expect(ConfirmationService.prototype.confirm).toHaveBeenCalledWith(expect.stringContaining('Enregistrer un paiement de 100,50 f'));
  post.flush({}, {status:500,statusText:'Synthetic failure'});render();expect(root().querySelector('.payment-message')?.textContent).toContain('Résultat incertain');language.setLanguage('en');render();http.expectNone(()=>true);expect(root().querySelector('.payment-message')?.textContent).toContain('Result uncertain');expect(root().querySelector('.record-payment')).toBeNull();
  root().querySelector<HTMLButtonElement>('.replay-payment')!.click();const replay=http.expectOne(req=>req.method==='POST');expect(replay.request.body).toBe(body);expect(replay.request.headers.get('Idempotency-Key')).toBe(key);replay.flush({}, {status:500,statusText:'Synthetic failure'});render();expect(panel().submission.state().phase).toBe('uncertain');
 });
 it('should remove an existing PDF during payment and recreate it only with freshly verified amounts',async()=>{
  let delivery=fixture.debugElement.query(By.directive(InvoiceDelivery)).componentInstance as InvoiceDelivery;
  await delivery.preparePdf();render();expect(root().querySelector('.download-pdf')).not.toBeNull();
  const post=pay();render();expect(root().querySelector('.delivery-controls')).toBeNull();expect(URL.revokeObjectURL).toHaveBeenCalled();
  expect(root().querySelector('.change-status')).toBeNull();fixture.componentInstance.changeStatus();http.expectNone(req=>req.method==='PATCH');
  post.flush({status:true,data:paymentReceipt()});render();expect(root().querySelector('.delivery-controls')).toBeNull();
  http.expectOne('/api/invoices/801').flush({data:paymentInvoice(801,100,1)});flushJournal();
  expect(fixture.componentInstance.invoice()?.amountPaid).toBe(100);expect(fixture.componentInstance.invoice()?.balance).toBe(900);
  expect(root().querySelector('.download-pdf')).toBeNull();delivery=fixture.debugElement.query(By.directive(InvoiceDelivery)).componentInstance as InvoiceDelivery;
  await delivery.preparePdf();render();expect(create).toHaveBeenLastCalledWith(expect.objectContaining({amountPaid:100,balance:900,paymentVersion:1}),'bon80',expect.any(AbortSignal));
 });
 it('should capture a complete remaining payment for MANAGER with exact confirmed versions',()=>{
  user.set({...TEST_CURRENT_USER,role:'MANAGER'});render();const bill=paymentInvoice(801,200,2);http.expectOne('/api/invoices/801').flush({data:bill});render();
  panel().fullBalance();panel().form.controls.method.setValue('WAVE');panel().submit();
  const post=http.expectOne(req=>req.method==='POST');expect(JSON.parse(post.request.body)).toEqual({amount:800,method:'WAVE',reason:null,reference:null,expected:{total:1000,paid:200,revision:1,paymentVersion:2}});
  const receipt=paymentReceipt(bill,800,'WAVE');receipt.entry.id=2;post.flush({status:true,data:receipt});http.expectOne('/api/invoices/801').flush({data:receipt.invoice});
  render();http.expectOne(req=>req.method==='GET'&&req.url.endsWith('/payments')).flush({status:true,data:paymentPage([{...paymentEntry(),amount:200},receipt.entry])});render();
  expect(root().querySelector('.payment-status')?.textContent).toBe('Bezahlt');expect(root().querySelector('.record-payment')).toBeNull();
 });
 it('should retain a sending command across routes without overwriting the other invoice',()=>{
  const post=pay();params.next(convertToParamMap({id:'802'}));render();http.expectOne('/api/invoices/802').flush({data:paymentInvoice(802)});render();
  expect(post.cancelled).toBe(false);expect(root().querySelector('.pending-invoice')).not.toBeNull();expect(root().querySelector('.change-status')).toBeNull();
  post.flush({status:true,data:paymentReceipt()});http.expectOne('/api/invoices/801').flush({data:paymentInvoice(801,100,1)});render();
  expect(fixture.componentInstance.invoice()?.id).toBe(802);expect(fixture.componentInstance.invoice()?.amountPaid).toBe(0);
 });
 it('should not infer a command outcome from a changed balance after navigating away and back',()=>{
  const post=pay(),key=post.request.headers.get('Idempotency-Key'),body=post.request.body;post.error(new ProgressEvent('error'));
  params.next(convertToParamMap({id:'802'}));render();http.expectOne('/api/invoices/802').flush({data:paymentInvoice(802)});render();
  params.next(convertToParamMap({id:'801'}));render();http.expectOne('/api/invoices/801').flush({data:paymentInvoice(801,100,1)});render();
  expect(root().querySelector('.delivery-controls')).toBeNull();expect(root().querySelector('.record-payment')).toBeNull();
  root().querySelector<HTMLButtonElement>('.replay-payment')!.click();const replay=http.expectOne(req=>req.method==='POST');expect(replay.request.body).toBe(body);expect(replay.request.headers.get('Idempotency-Key')).toBe(key);
  replay.flush({status:true,data:paymentReceipt()});http.expectOne('/api/invoices/801').flush({data:paymentInvoice(801,100,1)});flushJournal();expect(root().querySelector('.delivery-controls')).not.toBeNull();
 });
 it('should retain the command when the detail component is destroyed and replaced',()=>{
  const post=pay();fixture.destroy();expect(post.cancelled).toBe(false);post.error(new ProgressEvent('error'));
  fixture=TestBed.createComponent(InvoiceDetailPage);render();http.expectOne('/api/invoices/801').flush({data:paymentInvoice()});render();expect(root().querySelector('.replay-payment')).not.toBeNull();
 });
 it('should prevent payment entry while an assignment status mutation is unresolved',()=>{
  fixture.componentInstance.changeStatus();render();expect(root().querySelector('app-invoice-payments form')).toBeNull();
  panel().form.setValue({amount:'100',method:'CASH',reference:''});panel().submit();http.expectNone(req=>req.method==='POST');
  http.expectOne('/api/assignments/701/status').error(new ProgressEvent('error'));render();expect(root().querySelector('app-invoice-payments form')).toBeNull();
 });
 it('should cancel and hide session-owned payments on logout without blocking navigation',()=>{
  const post=pay();version++;user.set(null);expect(readLeave(fixture.componentInstance.canLeave())).toBe(true);render();expect(post.cancelled).toBe(true);
  expect(root().querySelector('.payments')).toBeNull();expect(TestBed.inject(PaymentSubmissionService).state().phase).toBe('idle');
 });
 it('should allow leaving a detail that has not loaded and confirm only dirty unsubmitted values',()=>{
  panel().form.markAsDirty();vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(false));expect(readLeave(fixture.componentInstance.canLeave())).toBe(false);
  vi.mocked(ConfirmationService.prototype.confirm).mockReturnValue(confirmationResult(true));params.next(convertToParamMap({id:'802'}));render();expect(readLeave(fixture.componentInstance.canLeave())).toBe(true);http.expectOne('/api/invoices/802').flush({data:paymentInvoice(802)});render();
 });
 it('should cancel an overlapping route read when the verified payment invoice arrives',()=>{
  const post=pay();params.next(convertToParamMap({id:'802'}));render();http.expectOne('/api/invoices/802').flush({data:paymentInvoice(802)});render();
  params.next(convertToParamMap({id:'801'}));render();const oldRead=http.expectOne('/api/invoices/801');
  post.flush({status:true,data:paymentReceipt()});http.expectOne('/api/invoices/801').flush({data:paymentInvoice(801,100,1)});
  expect(oldRead.cancelled).toBe(true);flushJournal();expect(fixture.componentInstance.invoice()?.amountPaid).toBe(100);
 });
 it('should preserve an already observed newer financial state when an older verifying read finishes later',()=>{
  const post=pay();post.flush({status:true,data:paymentReceipt()});const verifying=http.expectOne('/api/invoices/801');
  params.next(convertToParamMap({id:'802'}));render();http.expectOne('/api/invoices/802').flush({data:paymentInvoice(802)});render();
  params.next(convertToParamMap({id:'801'}));render();http.expectOne('/api/invoices/801').flush({data:paymentInvoice(801,0,2)});render();
  verifying.flush({data:paymentInvoice(801,100,1)});flushJournal();
  expect(fixture.componentInstance.invoice()?.amountPaid).toBe(0);expect(fixture.componentInstance.invoice()?.paymentVersion).toBe(2);
 });

});
