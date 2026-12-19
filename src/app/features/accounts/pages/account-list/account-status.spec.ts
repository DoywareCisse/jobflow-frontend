import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountList } from './account-list';
import { AuthService } from '../../../../core/auth/auth.service';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../../../core/auth/testing/auth.fixtures';
import { AccountResponse, AccountStatus } from '../../models/account.models';
import { createAccountPage, TEST_ACCOUNT } from '../../testing/account.fixtures';

describe('Account status management', () => {
  let fixture: ComponentFixture<AccountList>; let http: HttpTestingController;
  const user = signal<CurrentUser | null>(null); let version = 1;
  const auth = { currentUser: user.asReadonly(), role: computed(() => user()?.role ?? null),
    isAuthenticated: computed(() => user() !== null), getSessionVersion: () => version, logout: vi.fn(() => {version++;user.set(null);}) };
  beforeEach(() => {
    version=1; user.set({...TEST_CURRENT_USER}); auth.logout.mockClear();
    TestBed.configureTestingModule({ imports:[AccountList], providers:[provideRouter([]),provideHttpClient(),provideHttpClientTesting(),{provide:AuthService,useValue:auth}] });
    http=TestBed.inject(HttpTestingController);fixture=TestBed.createComponent(AccountList);
  });
  afterEach(()=>{try{http.verify();}finally{TestBed.resetTestingModule();}});
  function root(): HTMLElement{return fixture.nativeElement;}
  function render():void{fixture.detectChanges();TestBed.tick();fixture.detectChanges();}
  function get(){return http.expectOne('/api/accounts/employees?page=0&size=20');}
  function ready(row:AccountResponse=TEST_ACCOUNT):void{render();get().flush({data:createAccountPage([row])});render();}
  function click(selector:string):void{root().querySelector<HTMLButtonElement>(selector)!.click();render();}
  function choose(status:AccountStatus):void{const select=root().querySelector<HTMLSelectElement>('#account-status-target')!;select.value=status;select.dispatchEvent(new Event('change'));render();}
  function pending(){return http.expectOne('/api/accounts/101/status');}

  it('should require confirmation, block unchanged values and cancel without writes',()=>{
    ready();click('.change-status');expect(root().querySelector<HTMLButtonElement>('.confirm-status')!.disabled).toBe(true);
    fixture.componentInstance.confirmStatus();choose('BLOCKED');click('.cancel-status');
    http.expectNone(()=>true);expect(root().querySelector('.status-confirmation')).toBeNull();
  });
  it.each(['PENDING','BLOCKED','DISABLED'] as const)('should send only status %s once and reload on a void acknowledgement',status=>{
    ready();click('.change-status');choose(status);click('.confirm-status');const put=pending();
    expect(put.request.method).toBe('PUT');expect(put.request.body).toEqual({status});
    fixture.componentInstance.confirmStatus();fixture.componentInstance.loadAccounts();fixture.componentInstance.changeSearch('ignored');
    fixture.componentInstance.changePageSize('5');http.expectNone(()=>true);
    expect(root().querySelector<HTMLSelectElement>('#account-page-size')!.disabled).toBe(true);
    put.flush(null);render();expect(root().querySelector('table')).toBeNull();
    get().flush({data:createAccountPage([{...TEST_ACCOUNT,accountStatus:status,loginEnabled:false}])});render();
    expect(root().querySelector('.account-status')!.getAttribute('data-status')).toBe(status);
    expect(root().querySelector('.status-notice')!.textContent).toContain('gespeichert');
  });
  it('should activate a blocked account using the existing PUT contract',()=>{
    ready({...TEST_ACCOUNT,accountStatus:'BLOCKED',loginEnabled:false});click('.change-status');choose('ACTIVE');click('.confirm-status');
    const put=pending();expect(put.request.body).toEqual({status:'ACTIVE'});put.flush(null);render();get().flush({data:createAccountPage([TEST_ACCOUNT])});render();
  });
  it.each([{employmentStatus:'INACTIVE' as const,employeeArchived:false},{employmentStatus:'ACTIVE' as const,employeeArchived:true}])('should prevent activation for unavailable employees %#',condition=>{
    ready({...TEST_ACCOUNT,...condition,accountStatus:'BLOCKED',loginEnabled:false});click('.change-status');choose('ACTIVE');
    fixture.componentInstance.confirmStatus();http.expectNone(()=>true);
    expect(root().querySelector<HTMLButtonElement>('.confirm-status')!.disabled).toBe(true);
  });
  it.each([400,403,404,409,500,0])('should handle HTTP %s without a write retry or optimistic status change',status=>{
    ready();click('.change-status');choose('BLOCKED');click('.confirm-status');const put=pending();
    if(status===0)put.error(new ProgressEvent('error'));else put.flush({}, {status,statusText:'Error'});render();
    expect(root().querySelector('.status-error')).not.toBeNull();expect(auth.logout).not.toHaveBeenCalled();
    expect(root().querySelector('.account-status')!.getAttribute('data-status')).toBe('ACTIVE');
    fixture.componentInstance.confirmStatus();http.expectNone(()=>true);
    if(status===409)expect(root().querySelector('.status-error')!.textContent).toContain('Administrator muss erhalten bleiben');
  });
  it('should log out self by accountId rather than employeeId only after success',()=>{
    user.set({...TEST_CURRENT_USER,accountId:101,employeeId:999});ready();click('.change-status');
    expect(root().querySelector('.self-status-notice')).not.toBeNull();choose('DISABLED');click('.confirm-status');
    expect(auth.logout).not.toHaveBeenCalled();pending().flush(null);render();
    expect(auth.logout).toHaveBeenCalledTimes(1);http.expectNone(()=>true);
  });
  it('should not confuse a matching employeeId with the current accountId',()=>{
    user.set({...TEST_CURRENT_USER,accountId:999,employeeId:101});ready();click('.change-status');choose('BLOCKED');click('.confirm-status');pending().flush(null);render();
    expect(auth.logout).not.toHaveBeenCalled();get().flush({data:createAccountPage([{...TEST_ACCOUNT,accountStatus:'BLOCKED',loginEnabled:false}])});render();
  });
  it('should disclose read failure after an acknowledged write without resending it',()=>{
    ready();click('.change-status');choose('BLOCKED');click('.confirm-status');pending().flush(null);render();get().flush({}, {status:500,statusText:'Error'});render();
    expect(root().querySelector('.status-notice')).not.toBeNull();expect(root().querySelector('.error-state')).not.toBeNull();http.expectNone(()=>true);
    click('.retry-button');get().flush({data:createAccountPage([])});render();http.expectNone(req=>req.method==='PUT');
  });
  it('should clear confirmation on a new search draft',()=>{
    ready();click('.change-status');fixture.componentInstance.changeSearch('Draft');render();expect(root().querySelector('.status-confirmation')).toBeNull();fixture.destroy();http.expectNone(()=>true);
  });
  it('should cancel a pending write when identity changes and reject old results',()=>{
    ready();click('.change-status');choose('BLOCKED');click('.confirm-status');const put=pending();
    version++;user.set({...TEST_CURRENT_USER,accountId:999});render();expect(put.cancelled).toBe(true);
    get().flush({data:createAccountPage([])});render();expect(root().querySelector('.status-notice')).toBeNull();
  });
  it('should discard a late acknowledgement after logout before cancellation',()=>{
    ready();click('.change-status');choose('BLOCKED');click('.confirm-status');const put=pending();version++;user.set(null);put.flush(null);
    expect(auth.logout).not.toHaveBeenCalled();render();http.expectNone(()=>true);
  });
  it('should cancel a pending write on destroy',()=>{
    ready();click('.change-status');choose('BLOCKED');click('.confirm-status');const put=pending();fixture.destroy();expect(put.cancelled).toBe(true);
  });
  it.each<UserRole>(['MANAGER','EMPLOYEE','ACCOUNTING','CUSTOMER'])('should reject status handlers for %s',role=>{
    user.set({...TEST_CURRENT_USER,role});render();fixture.componentInstance.requestStatus(101);fixture.componentInstance.confirmStatus();http.expectNone(()=>true);
  });
});
