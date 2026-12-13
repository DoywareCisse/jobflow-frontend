import { TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from '../../../core/auth/auth.service';
import { CurrentUser, UserRole } from '../../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../../core/auth/testing/auth.fixtures';
import { IntakeSubmissionService } from './intake-submission.service';
import { buildIntakeRequest, validStoredIntake } from '../intake-contract';
import { reviewFixture, storedFixture } from '../testing/intake.fixtures';

describe('IntakeSubmissionService', () => {
 let service: IntakeSubmissionService;let http: HttpTestingController;let version=1;
 const user=signal<CurrentUser|null>(null);const auth={currentUser:user.asReadonly(),role:computed(()=>user()?.role??null),isAuthenticated:computed(()=>!!user()),getSessionVersion:()=>version};
 beforeEach(()=>{version=1;user.set({...TEST_CURRENT_USER});TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting(),{provide:AuthService,useValue:auth}]});service=TestBed.inject(IntakeSubmissionService);http=TestBed.inject(HttpTestingController);});
 afterEach(()=>{try{http.verify();}finally{TestBed.resetTestingModule();}});
 const review=()=>reviewFixture(user()!,version);
 function pending(){const req=http.expectOne('/api/assignments');expect(req.request.method).toBe('POST');expect(req.request.headers.get('Content-Type')).toBe('application/json');return req;}
 it('should send a minimal new-customer body once with a UUID header',()=>{
  const snapshot=review();service.submit(snapshot);const req=pending();const body=JSON.parse(req.request.body);
  expect(body).toEqual({title:'Wäscheauftrag',description:null,acceptedByEmployeeId:42,priority:'NORMAL',paid:false,jobs:[{jobId:12,quantity:2}],newCustomer:{firstName:'Test',lastName:'Kunde',phone:'709123456',email:null,address:null}});
  expect(req.request.headers.get('Idempotency-Key')).toMatch(/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i);
  service.submit(snapshot);service.retry();http.expectNone(()=>true);req.flush({data:storedFixture(body)});expect(service.state().phase).toBe('success');
  service.submit(snapshot);service.retry();http.expectNone(()=>true);
 });
 it('should use only customerId for existing customers and preserve authoritative repricing',()=>{
  const snapshot=review();snapshot.customer.id=91;service.submit(snapshot);const req=pending();const body=JSON.parse(req.request.body);expect(body.customerId).toBe(91);expect(body.newCustomer).toBeUndefined();
  req.flush({data:storedFixture(body,750)});const state=service.state();expect(state.phase).toBe('success');if(state.phase==='success')expect(state.result.invoice.amountTotal).toBe(1500);
 });
 it.each([0,500,502,408,429])('should preserve exact bytes/key after uncertain HTTP %s and retry only explicitly',status=>{
  const snapshot=review();service.submit(snapshot);const first=pending();const body=first.request.body,key=first.request.headers.get('Idempotency-Key');
  if(status===0)first.error(new ProgressEvent('error'));else first.flush({}, {status,statusText:'Failure'});
  expect(service.state().phase).toBe('uncertain');expect(service.startNew()).toBe(false);expect(service.editRejected()).toBeNull();http.expectNone(()=>true);
  snapshot.title='Modified outside';snapshot.lines[0].quantity='9';service.submit(snapshot);http.expectNone(()=>true);
  service.retry();const retry=pending();expect(retry.request.body).toBe(body);expect(retry.request.headers.get('Idempotency-Key')).toBe(key);retry.flush({data:storedFixture(JSON.parse(body))});expect(service.state().phase).toBe('success');
 });
 it.each([400,403,404,409,422])('should retain a confirmed rejection for editing after HTTP %s',status=>{
  service.submit(review());pending().flush({message:'Rejected'}, {status,statusText:'Rejected'});expect(service.state().phase).toBe('rejected');http.expectNone(()=>true);expect(service.editRejected()).not.toBeNull();expect(service.state().phase).toBe('idle');
 });
 it('should keep earlier uncertainty even if a later replay is forbidden',()=>{
  service.submit(review());const first=pending();const body=first.request.body,key=first.request.headers.get('Idempotency-Key');first.error(new ProgressEvent('error'));service.retry();const retry=pending();expect(retry.request.body).toBe(body);expect(retry.request.headers.get('Idempotency-Key')).toBe(key);
  retry.flush({}, {status:403,statusText:'Forbidden'});expect(service.state().phase).toBe('uncertain');expect(service.editRejected()).toBeNull();
 });
 it('should treat a different-request key conflict as unresolved rather than create a new key',()=>{
  service.submit(review());pending().flush({message:'Idempotency-Key was already used for a different request'}, {status:409,statusText:'Conflict'});expect(service.state().phase).toBe('uncertain');expect(service.editRejected()).toBeNull();
 });
 it('should preserve the key on a direct rejected retry',()=>{
  service.submit(review());const first=pending(),key=first.request.headers.get('Idempotency-Key');first.flush({}, {status:409,statusText:'Conflict'});service.retry();const second=pending();expect(second.request.headers.get('Idempotency-Key')).toBe(key);second.flush({data:storedFixture(JSON.parse(second.request.body))});
 });
 it('should not present malformed success as a saved order',()=>{
  service.submit(review());pending().flush({data:{id:1}});expect(service.state().phase).toBe('uncertain');http.expectNone(()=>true);
 });
 it('should hide late success immediately after identity change',()=>{
  service.submit(review());const req=pending(),body=JSON.parse(req.request.body);version++;user.set({...TEST_CURRENT_USER,accountId:99});req.flush({data:storedFixture(body)});expect(service.state().phase).toBe('idle');TestBed.tick();expect(service.state().phase).toBe('idle');
 });
 it('should cancel and clear command state on logout',()=>{
  service.submit(review());const req=pending();version++;user.set(null);expect(service.state().phase).toBe('idle');TestBed.tick();expect(req.cancelled).toBe(true);
 });
 it.each<UserRole>(['EMPLOYEE','ACCOUNTING','CUSTOMER'])('should deny service submission for %s',role=>{
  user.set({...TEST_CURRENT_USER,role});service.submit(review());http.expectNone(()=>true);expect(service.state().phase).toBe('idle');
 });
 it('should only allow a new logical command after success',()=>{
  service.submit(review());const first=pending(),key=first.request.headers.get('Idempotency-Key');expect(service.startNew()).toBe(false);first.flush({data:storedFixture(JSON.parse(first.request.body))});expect(service.startNew()).toBe(true);expect(service.startNew()).toBe(false);
  service.submit(review());const second=pending();expect(second.request.headers.get('Idempotency-Key')).not.toBe(key);second.flush({data:storedFixture(JSON.parse(second.request.body))});
 });
});

describe('Stored intake receipt validation',()=>{
 const request=()=>buildIntakeRequest(reviewFixture({...TEST_CURRENT_USER}));
 it('should accept server repricing and derived paid=true for a free unpaid order',()=>{const req=request();expect(validStoredIntake(storedFixture(req,750),req)).toBe(true);expect(validStoredIntake(storedFixture(req,0),req)).toBe(true);});
 it.each(['assignmentId','employee','customer','number','date','total','paid','quantity','job','currency','cancelled'])('should reject mismatched receipt field %s',field=>{
  const req=request();const receipt=storedFixture(req);
  switch(field){case'assignmentId':receipt.invoice.assignmentId=999;break;case'employee':receipt.acceptedByEmployeeId=99;break;case'customer':receipt.invoice.customerPhone='+221709000000';break;case'number':receipt.invoice.invoiceNumber='';break;case'date':receipt.dueDate='2026-02-31';break;case'total':receipt.invoice.amountTotal=2000;break;case'paid':receipt.invoice.paid=true;break;case'quantity':receipt.invoice.lines[0].quantity=3;break;case'job':receipt.invoice.lines[0].jobId=99;break;case'currency':receipt.invoice.currency='EUR' as 'FCFA';break;case'cancelled':receipt.invoice.cancelled=true;break;}
  expect(validStoredIntake(receipt,req)).toBe(false);
 });
});
