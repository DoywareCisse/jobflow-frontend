import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FormControl } from '@angular/forms';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AccountCreate, accountPasswordValidator } from './account-create';
import { AuthService } from '../../../../core/auth/auth.service';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../../../core/auth/testing/auth.fixtures';
import { createTestPage } from '../../../employees/testing/employee.fixtures';
const candidate = { id: 81, firstName: 'Awa', lastName: 'Fall', phone: '+221771234580' };
const created = { id: 101, employeeId: 81, loginPhone: candidate.phone, role: 'EMPLOYEE', accountType: 'EMPLOYEE', accountStatus: 'ACTIVE' };
describe('AccountCreate', () => {
  let fixture: ComponentFixture<AccountCreate>; let http: HttpTestingController;
  const user = signal<CurrentUser | null>(null); let version = 1;
  const auth = { currentUser: user.asReadonly(), role: computed(() => user()?.role ?? null), isAuthenticated: computed(() => user() !== null), getSessionVersion: () => version };
  beforeEach(() => {
    version = 1; user.set({ ...TEST_CURRENT_USER });
    TestBed.configureTestingModule({ imports: [AccountCreate], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), { provide: AuthService, useValue: auth }] });
    http = TestBed.inject(HttpTestingController); fixture = TestBed.createComponent(AccountCreate);
  });
  afterEach(() => { try { http.verify(); } finally { TestBed.resetTestingModule(); } });
  function root(): HTMLElement { return fixture.nativeElement; }
  function render(): void { fixture.detectChanges(); TestBed.tick(); fixture.detectChanges(); }
  function candidates() { return http.expectOne('/api/accounts/employees/candidates?page=0&size=20'); }
  function ready(): void { render(); candidates().flush({ data: createTestPage([candidate]) }); render(); }
  function fill(): void { fixture.componentInstance.form.setValue({ employeeId: 81, role: 'EMPLOYEE', password: ' 12345678 ', confirmation: ' 12345678 ' }); render(); }
  function send() { fixture.componentInstance.submit(); render(); return http.expectOne('/api/accounts/employees'); }
  it.each<UserRole | null>(['MANAGER','EMPLOYEE','ACCOUNTING','CUSTOMER',null])('should deny loading and creation for %s', role => {
    user.set(role ? { ...TEST_CURRENT_USER, role } : null); render(); fixture.componentInstance.submit(); fixture.componentInstance.loadCandidates();
    http.expectNone(() => true); expect(root().querySelector('form')).toBeNull();
  });
  it('should enable the form only after loading and offer exactly two roles', () => {
    render(); expect(fixture.componentInstance.form.disabled).toBe(true); candidates().flush({ data: createTestPage([candidate]) }); render();
    expect(fixture.componentInstance.form.enabled).toBe(true); expect(root().querySelector('#employeeId')!.textContent).toContain('Awa Fall'); expect(root().querySelectorAll('#role option').length).toBe(2);
  });
  it('submits the selected employee from the separate card with the displayed manager role', () => {
    ready();
    const employee=root().querySelector<HTMLSelectElement>('#employeeId')!;
    expect(employee.form?.id).toBe('account-create-form');
    employee.value=employee.options[1].value; employee.dispatchEvent(new Event('change',{bubbles:true}));
    const roleSelect=root().querySelector<HTMLSelectElement>('#role')!;
    expect([...roleSelect.options].map(option=>option.textContent)).toEqual(['Mitarbeiter','Manager']);
    roleSelect.value='MANAGER'; roleSelect.dispatchEvent(new Event('change',{bubbles:true}));
    for(const id of ['password','confirmation']){const input=root().querySelector<HTMLInputElement>('#'+id)!;input.value='SyntheticPass123!';input.dispatchEvent(new Event('input',{bubbles:true}));}
    render();
    expect(root().querySelector<HTMLDetailsElement>('.password-rules details')?.open).toBe(false);
    root().querySelector<HTMLButtonElement>('.submit-account')!.click(); render();
    const post=http.expectOne('/api/accounts/employees');
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual({employeeId:81,role:'MANAGER',password:'SyntheticPass123!'});
    expect(root().querySelector('.cancel-create')).toBeNull();
    expect(root().querySelector<HTMLInputElement>('#password')?.value).toBe('');
    post.flush({data:{...created,role:'MANAGER'}}); render();
    expect(root().querySelector('.success-panel')?.textContent).toContain('Manager');
    expect(root().querySelector('.success-panel')?.textContent).toContain(candidate.phone);
    expect(root().querySelector('.return-to-accounts')?.getAttribute('href')).toBe('/accounts');
    expect(root().querySelector('form')).toBeNull();
  });
  it('should show an empty list without an actionable form', () => {
    render(); candidates().flush({ data: createTestPage([]) }); render(); expect(root().querySelector('.empty-state')).not.toBeNull(); expect(root().querySelector('form')).toBeNull();
  });
  it('should recover a failed candidate load on explicit refresh', () => {
    render(); candidates().flush({}, { status: 500, statusText: 'Error' }); render();
    expect(root().querySelector('[role="alert"]')).not.toBeNull(); fixture.componentInstance.loadCandidates(); candidates().flush({ data: createTestPage([candidate]) }); render(); expect(root().querySelector('form')).not.toBeNull();
  });
  it('should clear drafts on a candidate page change', () => {
    render(); candidates().flush({ data: createTestPage([candidate],0,20,21) }); render(); fill(); fixture.componentInstance.loadCandidates(1);
    http.expectOne('/api/accounts/employees/candidates?page=1&size=20').flush({ data: createTestPage([candidate],1,20,21) }); render(); expect(fixture.componentInstance.form.controls.password.value).toBe('');
  });
  it('should reject mismatched confirmation and employees outside the loaded page', () => {
    ready(); fill(); fixture.componentInstance.form.controls.employeeId.setValue(999); fixture.componentInstance.submit(); fill(); fixture.componentInstance.form.controls.confirmation.setValue('different'); fixture.componentInstance.submit(); http.expectNone(() => true);
  });
  it('should send an untrimmed password once, clear it immediately and prevent duplicate creation', () => {
    ready(); fill(); const request = send(); expect(request.request.body).toEqual({ employeeId: 81, role: 'EMPLOYEE', password: ' 12345678 ' });
    expect(fixture.componentInstance.form.controls.password.value).toBe(''); expect(fixture.componentInstance.form.controls.confirmation.value).toBe(''); fixture.componentInstance.submit(); http.expectNone(() => true);
    request.flush({ data: created }); render(); expect(root().querySelector('.success-panel')).not.toBeNull(); fixture.componentInstance.submit(); http.expectNone(() => true);
  });
  it.each([400,403,404,409,500,0])('should handle HTTP %s without automatic retry or password retention', status => {
    ready(); fill(); const request = send(); if(status===0) request.error(new ProgressEvent('error')); else request.flush({}, { status, statusText: 'Error' }); render();
    expect(root().querySelector('.create-error')).not.toBeNull(); expect(fixture.componentInstance.form.controls.password.value).toBe(''); http.expectNone(() => true);
  });
  it('should not claim success on a mismatching response', () => {
    ready(); fill(); send().flush({ data: { ...created, employeeId: 999 } }); render(); expect(root().querySelector('.success-panel')).toBeNull(); expect(root().querySelector('.create-error')!.textContent).toContain('Kontenliste prüfen');
  });
  it('should cancel an old session write and clear drafts on identity change', () => {
    ready(); fill(); const pending=send(); version++; user.set({ ...TEST_CURRENT_USER, accountId: 999 }); render(); expect(pending.cancelled).toBe(true); candidates().flush({ data: createTestPage([]) }); render(); expect(fixture.componentInstance.form.controls.password.value).toBe('');
  });
  it('should discard success arriving after logout before cancellation runs', () => {
    ready(); fill(); const pending=send(); version++; user.set(null); pending.flush({ data: created }); expect(fixture.componentInstance.created()).toBeNull(); render(); expect(root().querySelector('form')).toBeNull();
  });
  it('should cancel and clear on destroy', () => {
    ready(); fill(); const pending=send(); fixture.destroy(); expect(pending.cancelled).toBe(true); expect(fixture.componentInstance.form.controls.password.value).toBe('');
  });
});
describe('Account password rules', () => {
  it.each(['','        ','short','x'.repeat(65),'é'.repeat(37)])('should reject invalid case %#', value => expect(accountPasswordValidator(new FormControl(value))).not.toBeNull());
  it.each(['12345678','x'.repeat(64),'é'.repeat(36),' 12345678 '])('should accept valid case %#', value => expect(accountPasswordValidator(new FormControl(value))).toBeNull());
});
