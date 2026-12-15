import { TestBed } from '@angular/core/testing';
import { computed,signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController,provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach,beforeEach,describe,expect,it,vi } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { CurrentUser,UserRole } from '../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../core/auth/testing/auth.fixtures';
import { PaymentSubmissionService } from './payment-submission.service';
import { paymentInvoice,paymentReceipt } from './payment.fixtures';
describe('PaymentSubmissionService',()=>{
 let service:PaymentSubmissionService,http:HttpTestingController,version=1;const user=signal<CurrentUser|null>(null);
 const auth={currentUser:user.asReadonly(),role:computed(()=>user()?.role??null),isAuthenticated:computed(()=>!!user()),getSessionVersion:()=>version};
 beforeEach(()=>{version=1;user.set({...TEST_CURRENT_USER});TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting(),{provide:AuthService,useValue:auth}]});
  service=TestBed.inject(PaymentSubmissionService);http=TestBed.inject(HttpTestingController);TestBed.tick();});
 afterEach(()=>{try{http.verify();}finally{vi.restoreAllMocks();TestBed.resetTestingModule();}});
 const start=()=>{expect(service.start(paymentInvoice(),'100','CASH','')).toBe(true);return http.expectOne('/api/invoices/801/payments');};
 it('should send one immutable keyed command and verify a fresh invoice before completion',()=>{
  const bill=paymentInvoice();service.start(bill,'100','CASH','');bill.amountPaid=99;
  const post=http.expectOne('/api/invoices/801/payments');const body=JSON.parse(post.request.body);
  expect(body.expected.paid).toBe(0);expect(post.request.headers.get('Idempotency-Key')).toMatch(/^[0-9a-f-]{36}$/);
  expect(service.start(paymentInvoice(),'100','CASH','')).toBe(false);
  post.flush({status:true,data:paymentReceipt()});expect(service.state().phase).toBe('checking');expect(service.blocking()).toBe(true);
  const fresh=paymentInvoice(801,100,1);http.expectOne('/api/invoices/801').flush({data:fresh});
  expect(service.state().phase).toBe('verified');expect(service.blocking()).toBe(false);
  expect(service.start(fresh,'100','CASH','')).toBe(false);service.acknowledge();expect(service.state().phase).toBe('idle');
 });
 it('should deliberately replay exactly the original body and key after a transport failure',()=>{
  const post=start(),body=post.request.body,key=post.request.headers.get('Idempotency-Key');post.error(new ProgressEvent('error'));
  expect(service.state().phase).toBe('uncertain');service.acknowledge();expect(service.state().phase).toBe('uncertain');
  service.replay();const replay=http.expectOne('/api/invoices/801/payments');expect(replay.request.body).toBe(body);expect(replay.request.headers.get('Idempotency-Key')).toBe(key);
  service.replay();http.expectNone(()=>true);replay.flush({status:true,data:paymentReceipt()});http.expectOne('/api/invoices/801').flush({data:paymentInvoice(801,100,1)});
  expect(service.state().phase).toBe('verified');
 });
 it.each([400,403,404,409,422])('should retain a known rejection %s through a failed read',status=>{
  start().flush({}, {status,statusText:'Rejected'});expect(service.state().phase).toBe('rejected');
  service.refresh();http.expectOne('/api/invoices/801').flush({}, {status:500,statusText:'Error'});expect(service.state().phase).toBe('rejected');
  service.refresh();http.expectOne('/api/invoices/801').flush({data:paymentInvoice()});const state=service.state();expect(state.phase).toBe('verified');
  if(state.phase!=='idle')expect(state.outcome).toBe('rejected');
 });
 it('should not turn a later rejection into proof that an earlier uncertain attempt failed',()=>{
  start().error(new ProgressEvent('error'));service.replay();http.expectOne('/api/invoices/801/payments').flush({}, {status:409,statusText:'Conflict'});
  expect(service.state().phase).toBe('uncertain');service.refresh();http.expectNone(()=>true);
 });
 it('should treat a reused-key conflict as unresolved',()=>{
  start().flush({message:'Idempotency-Key was already used for a different request'},{status:409,statusText:'Conflict'});expect(service.state().phase).toBe('uncertain');
 });
 it('should not trust a malformed or unrelated acknowledgement',()=>{
  const receipt=paymentReceipt();receipt.entry.actorAccountId=99;start().flush({status:true,data:receipt});
  expect(service.state().phase).toBe('uncertain');http.expectNone('/api/invoices/801');
 });
 it('should refresh without another POST when payment is acknowledged but the fresh read fails',()=>{
  start().flush({status:true,data:paymentReceipt()});http.expectOne('/api/invoices/801').flush({}, {status:500,statusText:'Error'});
  expect(service.state().phase).toBe('uncertain');service.replay();http.expectNone(()=>true);
  service.refresh();http.expectOne('/api/invoices/801').flush({data:paymentInvoice(801,100,1)});expect(service.state().phase).toBe('verified');
 });
 it('should reject a stale verifying read and allow later journal movements in a newer state',()=>{
  start().flush({status:true,data:paymentReceipt()});http.expectOne('/api/invoices/801').flush({data:paymentInvoice()});expect(service.state().phase).toBe('uncertain');
  service.refresh();http.expectOne('/api/invoices/801').flush({data:paymentInvoice(801,0,2)});expect(service.state().phase).toBe('verified');
 });
 it('should hide and cancel a command on logout',()=>{
  const post=start();version++;user.set(null);expect(service.state().phase).toBe('idle');TestBed.tick();expect(post.cancelled).toBe(true);
 });
 it('should cancel the previous session even when a new command starts before the cleanup effect',()=>{
  const post=start();version++;user.set({...TEST_CURRENT_USER});expect(service.start(paymentInvoice(802),'5','WAVE','')).toBe(true);
  expect(post.cancelled).toBe(true);const next=http.expectOne('/api/invoices/802/payments');next.error(new ProgressEvent('error'));TestBed.tick();expect(service.state().phase).toBe('uncertain');
 });
 it.each<UserRole>(['EMPLOYEE','ACCOUNTING','CUSTOMER'])('should reject direct writes for %s',role=>{
  user.set({...TEST_CURRENT_USER,role});expect(service.start(paymentInvoice(),'1','CASH','')).toBe(false);http.expectNone(()=>true);
 });
 it('should block another invoice while a payment is unresolved',()=>{
  start().error(new ProgressEvent('error'));expect(service.start(paymentInvoice(802),'5','CASH','')).toBe(false);http.expectNone(()=>true);
 });
 it('should not send without secure UUID generation',()=>{
  vi.spyOn(globalThis.crypto,'randomUUID').mockImplementation(()=>{throw Error('Unavailable');});expect(service.start(paymentInvoice(),'1','CASH','')).toBe(false);http.expectNone(()=>true);
 });
 it('should warn before browser reload only while the payment result remains unresolved',()=>{
  const idle=new Event('beforeunload',{cancelable:true});window.dispatchEvent(idle);expect(idle.defaultPrevented).toBe(false);
  const post=start();const pending=new Event('beforeunload',{cancelable:true});window.dispatchEvent(pending);expect(pending.defaultPrevented).toBe(true);
  post.error(new ProgressEvent('error'));user.set(null);const loggedOut=new Event('beforeunload',{cancelable:true});window.dispatchEvent(loggedOut);expect(loggedOut.defaultPrevented).toBe(false);
 });

});
