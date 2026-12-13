import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { BehaviorSubject } from 'rxjs';
import { afterEach,beforeEach,describe,expect,it } from 'vitest';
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
 beforeEach(()=>{version=1;user.set({...TEST_CURRENT_USER});params=new BehaviorSubject(convertToParamMap({id:'801'}));
 TestBed.configureTestingModule({imports:[InvoiceDetailPage],providers:[provideRouter([]),provideHttpClient(),provideHttpClientTesting(),{provide:AuthService,useValue:auth},{provide:ActivatedRoute,useValue:{paramMap:params}}]});
 http=TestBed.inject(HttpTestingController);fixture=TestBed.createComponent(InvoiceDetailPage);});
 afterEach(()=>{try{fixture.destroy();http.verify();}finally{TestBed.resetTestingModule();}});
 const render=()=>{fixture.detectChanges();TestBed.tick();fixture.detectChanges();};
 const root=():HTMLElement=>fixture.nativeElement;
 function load(){render();const req=http.expectOne('/api/invoices/801');expect(req.request.method).toBe('GET');return req;}
 it('should show fresh invoice snapshots and allow a different accepting employee',()=>{
 load().flush({data:invoiceFixture()});render();expect(root().textContent).toContain('INV-SYNTHETIC-DETAIL');expect(root().textContent).toContain('Other Employee');
 expect(root().textContent).toContain('1.000,00 FCFA');expect(root().textContent).toContain('13.12.2026');expect(root().querySelector('a')!.getAttribute('href')).toBe('/assignments/create');http.expectNone(()=>true);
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
 it.each<UserRole>(['EMPLOYEE','ACCOUNTING','CUSTOMER'])('should deny component reads for %s',role=>{user.set({...TEST_CURRENT_USER,role});render();expect(root().textContent).toContain('Keine Berechtigung');fixture.componentInstance.retry();http.expectNone(()=>true);});
 it('should cancel on component destruction',()=>{const req=load();fixture.destroy();expect(req.cancelled).toBe(true);});
});
describe('Invoice read contract',()=>{
 it('should allow snapshots with optional legacy null fields and later partial payment',()=>{const bill=invoiceFixture();bill.employeeId=null;bill.employeeName=null;bill.invoiceDate=null;bill.amountPaid=200;bill.balance=800;expect(validInvoice(bill,801)).toBe(true);});
 it.each(['amount','line','balance','date','paid','currency'] as const)('should reject invalid %s',field=>{const bill=invoiceFixture();
 switch(field){case'amount':bill.amountTotal=-1;break;case'line':bill.lines[0].lineTotal=1;break;case'balance':bill.balance=0;break;case'date':bill.invoiceDate='2026-02-31';break;case'paid':bill.paid=true;break;case'currency':bill.currency='EUR' as 'FCFA';break;}
 expect(validInvoice(bill,801)).toBe(false);});
});
