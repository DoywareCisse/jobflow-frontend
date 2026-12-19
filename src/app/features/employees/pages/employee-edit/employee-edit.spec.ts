import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EmployeeEdit } from './employee-edit';
import { AuthService } from '../../../../core/auth/auth.service';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../../../core/auth/testing/auth.fixtures';
import { TEST_EMPLOYEE, TEST_EMPLOYEE_DETAILS } from '../../testing/employee.fixtures';

describe('EmployeeEdit loading', () => {
  let fixture: ComponentFixture<EmployeeEdit>;
  let http: HttpTestingController;
  let params: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  const authenticated = signal(true);
  const role = signal<UserRole | null>('ADMIN');
  const user = signal<CurrentUser | null>(TEST_CURRENT_USER);
  let version = 1;
  const logout = vi.fn(() => {
    version++;
    authenticated.set(false);
    user.set(null);
    role.set(null);
  });

  beforeEach(() => {
    authenticated.set(true);
    role.set('ADMIN');
    user.set(TEST_CURRENT_USER);
    version = 1;
    logout.mockClear();
    params = new BehaviorSubject(convertToParamMap({ id: '42' }));
    TestBed.configureTestingModule({
      imports: [EmployeeEdit],
      providers: [
        provideRouter([]), provideHttpClient(), provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { paramMap: params.asObservable() } },
        { provide: AuthService, useValue: {
          isAuthenticated: authenticated.asReadonly(), role: role.asReadonly(),
          currentUser: user.asReadonly(), getSessionVersion: () => version, logout
        } }
      ]
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(EmployeeEdit);
  });

  afterEach(() => {
    try { http.verify(); } finally { TestBed.resetTestingModule(); }
  });

  function render(): void {
    fixture.detectChanges();
    TestBed.tick();
    fixture.detectChanges();
  }

  function element(): HTMLElement { return fixture.nativeElement as HTMLElement; }
  function navigate(id: string): void {
    params.next(convertToParamMap({ id }));
    render();
  }

  function input(name: string): HTMLInputElement {
    return element().querySelector<HTMLInputElement>(`#${name}`)!;
  }

  function loadEmployee(): void {
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
  }

  function enter(name: string, value: string): void {
    input(name).value = value;
    input(name).dispatchEvent(new Event('input', { bubbles: true }));
    render();
  }

  function submit(): void {
    element().querySelector('form')!.dispatchEvent(new Event('submit', {
      bubbles: true, cancelable: true
    }));
    render();
  }

  it('keeps administrative confirmations outside profile submission and cancels archive without writing', () => {
    user.set({...TEST_CURRENT_USER,employeeId:99});
    loadEmployee();
    expect(element().querySelector('form .status-panel')).toBeNull();
    expect(element().querySelector('form .archive-panel')).toBeNull();
    const details=element().querySelector<HTMLDetailsElement>('details.more-actions')!;
    expect(details.open).toBe(false);
    details.querySelector('summary')!.click();
    expect(details.open).toBe(true);
    element().querySelector<HTMLButtonElement>('.request-archive')!.click(); render();
    expect(element().querySelector('.archive-confirmation')).not.toBeNull();
    expect(element().querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
    http.expectNone(req=>req.method!=='GET');
    element().querySelector<HTMLButtonElement>('.cancel-archive')!.click(); render();
    expect(element().querySelector('.archive-confirmation')).toBeNull();
    expect(element().querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(false);
    http.expectNone(()=>true);
  });
  it('EF01 should keep the form disabled and empty until details are loaded', () => {
    expect(fixture.componentInstance.employeeForm.disabled).toBe(true);
    expect(fixture.componentInstance.employeeForm.getRawValue()).toEqual({
      firstName: '', lastName: '', phone: '', email: '', jobTitle: ''
    });
    render();
    expect(element().querySelector('form')).toBeNull();
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
    expect(fixture.componentInstance.employeeForm.enabled).toBe(true);
    expect(fixture.componentInstance.employeeForm.valid).toBe(true);
    expect(fixture.componentInstance.employeeForm.pristine).toBe(true);
    expect(fixture.componentInstance.employeeForm.untouched).toBe(true);
  });

  it.each(['firstName', 'lastName'] as const)(
    'EF02 should validate trimmed name boundaries for %s', name => {
      loadEmployee();
      const control = fixture.componentInstance.employeeForm.controls[name];
      for (const value of ['', '   ', 'A', ' A ', 'A'.repeat(256)]) {
        control.setValue(value);
        expect(control.invalid, `invalid name length ${value.length}`).toBe(true);
      }
      for (const value of ['Ab', ' Ab ', 'A'.repeat(255), ` ${'A'.repeat(255)} `]) {
        control.setValue(value);
        expect(control.valid, `valid name length ${value.length}`).toBe(true);
      }
    }
  );

  it.each(['', ' ', '671234500', '77123450', '7712345000', '+221771234500', '77abcdefg'])(
    'EF03 should reject invalid local phone %s', phone => {
      loadEmployee();
      enter('phone', phone);
      expect(fixture.componentInstance.employeeForm.controls.phone.invalid).toBe(true);
    }
  );

  it('EF04 should validate a trimmed local phone without rewriting the input', () => {
    loadEmployee();
    enter('phone', ' 771234500 ');
    expect(fixture.componentInstance.employeeForm.controls.phone.valid).toBe(true);
    expect(input('phone').value).toBe(' 771234500 ');
  });

  it.each(['+33123456789', '+221671234500', '+22177123450', '+2217712345000'])(
    'EF05 should preserve unexpected backend phone %s instead of stripping a prefix', phone => {
      render();
      http.expectOne('/api/admin/employees/42').flush({ data: { ...TEST_EMPLOYEE_DETAILS, phone } });
      render();
      expect(input('phone').value).toBe(phone);
      expect(fixture.componentInstance.employeeForm.controls.phone.invalid).toBe(true);
    }
  );

  it('EF06 should preserve an already local backend phone', () => {
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: {
      ...TEST_EMPLOYEE_DETAILS, phone: '771234500'
    } });
    render();
    expect(input('phone').value).toBe('771234500');
    expect(fixture.componentInstance.employeeForm.controls.phone.valid).toBe(true);
  });

  it('EF07 should validate optional trimmed email and job title boundaries', () => {
    loadEmployee();
    const { email, jobTitle } = fixture.componentInstance.employeeForm.controls;
    for (const value of ['', '   ', ' test@example.com ']) {
      email.setValue(value);
      expect(email.valid).toBe(true);
    }
    for (const value of ['invalid', `${'a'.repeat(64)}@${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(63)}.com`]) {
      email.setValue(value);
      expect(email.invalid).toBe(true);
    }
    for (const value of ['', '   ', 'A'.repeat(255), ` ${'A'.repeat(255)} `]) {
      jobTitle.setValue(value);
      expect(jobTitle.valid).toBe(true);
    }
    jobTitle.setValue('A'.repeat(256));
    expect(jobTitle.hasError('maxlength')).toBe(true);
  });

  it('EF08 should display field errors only after blur and preserve DOM edits', () => {
    loadEmployee();
    enter('firstName', ' ');
    expect(element().querySelector('#firstName-error .field-error')).toBeNull();
    input('firstName').dispatchEvent(new Event('blur'));
    render();
    expect(element().querySelector('#firstName-error .field-error')?.textContent)
      .toContain('2 bis 255');
    expect(input('firstName').getAttribute('aria-invalid')).toBe('true');
    expect(input('firstName').getAttribute('aria-describedby')).toBe('firstName-error');
    enter('firstName', 'Updated');
    expect(element().querySelector('#firstName-error .field-error')).toBeNull();
    expect(fixture.componentInstance.employeeForm.controls.firstName.value).toBe('Updated');
    expect(fixture.componentInstance.employeeForm.dirty).toBe(true);
  });

  it('EF09 should show invalid field errors on submit without sending a write request', () => {
    loadEmployee();
    enter('firstName', '');
    const button = element().querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(button.disabled).toBe(false);
    submit();
    expect(fixture.componentInstance.employeeForm.controls.firstName.touched).toBe(true);
    expect(element().querySelector('#firstName-error .field-error')).not.toBeNull();
    http.expectNone(() => true);
  });

  it('EF10 should clear edits, touched and dirty state when another employee loads', () => {
    loadEmployee();
    enter('firstName', 'Unsaved');
    fixture.componentInstance.employeeForm.markAllAsTouched();
    navigate('43');
    const form = fixture.componentInstance.employeeForm;
    expect(form.getRawValue()).toEqual({ firstName: '', lastName: '', phone: '', email: '', jobTitle: '' });
    expect(form.disabled).toBe(true);
    expect(element().querySelector('form')).toBeNull();
    http.expectOne('/api/admin/employees/43').flush({ data: {
      ...TEST_EMPLOYEE_DETAILS, id: 43, firstName: 'Other', email: 'other@example.com'
    } });
    render();
    expect(input('firstName').value).toBe('Other');
    expect(input('email').value).toBe('other@example.com');
    expect(form.pristine).toBe(true);
    expect(form.untouched).toBe(true);
  });

  it('EF11 should clear a loaded draft after logout', () => {
    loadEmployee();
    enter('firstName', 'Unsaved');
    version++;
    authenticated.set(false);
    user.set(null);
    render();
    const form = fixture.componentInstance.employeeForm;
    expect(form.getRawValue().firstName).toBe('');
    expect(form.disabled).toBe(true);
    fixture.componentInstance.onSubmit();
    expect(form.untouched).toBe(true);
    http.expectNone(() => true);
  });

  it('EF12 should clear a draft after ADMIN identity changes', () => {
    loadEmployee();
    enter('firstName', 'Unsaved');
    version++;
    user.set({ ...TEST_CURRENT_USER, accountId: 2 });
    render();
    expect(fixture.componentInstance.employeeForm.getRawValue().firstName).toBe('');
    expect(fixture.componentInstance.employeeForm.disabled).toBe(true);
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
    expect(input('firstName').value).toBe(TEST_EMPLOYEE_DETAILS.firstName);
    expect(fixture.componentInstance.employeeForm.pristine).toBe(true);
  });

  it('EF13 should keep employment status outside the editable controls', () => {
    loadEmployee();
    expect(Object.keys(fixture.componentInstance.employeeForm.controls))
      .toEqual(['firstName', 'lastName', 'phone', 'email', 'jobTitle']);
    expect(element().querySelector('[formControlName="employmentStatus"]')).toBeNull();
    expect(element().querySelector('a[href="/employees"]')).not.toBeNull();
  });

  it('EU01 should PUT the complete trimmed request without administrative fields', () => {
    loadEmployee();
    enter('firstName', ' Updated ');
    enter('lastName', ' Example ');
    enter('phone', ' 771234500 ');
    enter('email', ' test@example.com ');
    enter('jobTitle', ' Supervisor ');
    submit();
    const request = http.expectOne('/api/employees/42');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      firstName: 'Updated', lastName: 'Example', phone: '771234500',
      email: 'test@example.com', jobTitle: 'Supervisor'
    });
    http.expectNone('/api/admin/employees/42');
    request.flush({ data: { ...TEST_EMPLOYEE, firstName: 'Updated' } });
    render();
    expect(element().querySelector('.success-panel')?.textContent).toContain('Updated');
    expect(element().querySelector('form')).toBeNull();
    expect(element().querySelector('.success-panel a')?.getAttribute('href')).toBe('/employees');
    expect(logout).not.toHaveBeenCalled();
  });

  it.each(['', '   '])('EU02 should send null for empty optional values %s', empty => {
    loadEmployee();
    enter('email', empty);
    enter('jobTitle', empty);
    submit();
    const request = http.expectOne('/api/employees/42');
    expect(request.request.body.email).toBeNull();
    expect(request.request.body.jobTitle).toBeNull();
    request.flush({ data: TEST_EMPLOYEE_DETAILS });
  });

  it('EU03 should disable inputs and prevent repeated submissions while saving and after success', () => {
    loadEmployee();
    submit();
    const request = http.expectOne('/api/employees/42');
    expect(fixture.componentInstance.submitting()).toBe(true);
    expect(fixture.componentInstance.employeeForm.disabled).toBe(true);
    expect(input('firstName').disabled).toBe(true);
    expect(element().querySelector('section')?.getAttribute('aria-busy')).toBe('true');
    expect(element().querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
    expect(element().querySelector('form footer a')).toBeNull();
    fixture.componentInstance.onSubmit();
    http.expectNone('/api/employees/42');
    request.flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
    expect(fixture.componentInstance.submitting()).toBe(false);
    expect(element().querySelector('.success-panel')).not.toBeNull();
    fixture.componentInstance.onSubmit();
    http.expectNone(() => true);
  });

  it.each([
    [400, 'Ungültige Eingaben.'], [401, 'Deine Sitzung ist abgelaufen.'],
    [403, 'Keine Berechtigung zum Bearbeiten'], [404, 'Mitarbeiter nicht gefunden.'],
    [409, 'bereits vergeben'], [500, 'nicht sicher gespeichert']
  ] as const)('EU04 should handle HTTP %s and preserve the draft without automatic retry', (status, message) => {
    loadEmployee();
    enter('firstName', 'Changed');
    enter('email', 'changed@example.com');
    submit();
    http.expectOne('/api/employees/42').flush({}, { status, statusText: 'Test error' });
    render();
    expect(element().querySelector('.save-error')?.textContent).toContain(message);
    expect(input('firstName').value).toBe('Changed');
    expect(input('email').value).toBe('changed@example.com');
    expect(input('firstName').disabled).toBe(false);
    expect(fixture.componentInstance.submitting()).toBe(false);
    expect(element().querySelector('.success-panel')).toBeNull();
    http.expectNone(() => true);
  });

  it('EU05 should report uncertain persistence after a network error', () => {
    loadEmployee();
    submit();
    http.expectOne('/api/employees/42').error(new ProgressEvent('error'));
    render();
    expect(element().querySelector('.save-error')?.textContent).toContain('Keine Verbindung');
    expect(element().querySelector('.save-error')?.textContent).toContain('vor einem erneuten Versuch');
    expect(fixture.componentInstance.employeeForm.enabled).toBe(true);
    http.expectNone(() => true);
  });

  it('EU06 should allow an explicit retry after a conflict', () => {
    loadEmployee();
    submit();
    http.expectOne('/api/employees/42').flush({}, { status: 409, statusText: 'Conflict' });
    render();
    enter('email', 'available@example.com');
    submit();
    expect(element().querySelector('.save-error')).toBeNull();
    const request = http.expectOne('/api/employees/42');
    expect(request.request.body.email).toBe('available@example.com');
    request.flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
    expect(element().querySelector('.success-panel')).not.toBeNull();
  });

  it.each<UserRole>(['MANAGER', 'EMPLOYEE', 'CUSTOMER', 'ACCOUNTING'])(
    'EU07 should prevent direct submission after role changes to %s', selected => {
      loadEmployee();
      role.set(selected);
      fixture.componentInstance.onSubmit();
      http.expectNone(() => true);
      render();
      expect(fixture.componentInstance.employeeForm.disabled).toBe(true);
    }
  );

  it('EU08 should prevent submission before details load or with an invalid route ID', () => {
    fixture.componentInstance.onSubmit();
    render();
    const get = http.expectOne('/api/admin/employees/42');
    fixture.componentInstance.onSubmit();
    http.expectNone('/api/employees/42');
    navigate('invalid');
    expect(get.cancelled).toBe(true);
    fixture.componentInstance.onSubmit();
    http.expectNone(() => true);
  });

  it('EU09 should cancel PUT and clear submission state on ID changes', () => {
    loadEmployee();
    submit();
    const put = http.expectOne('/api/employees/42');
    navigate('43');
    expect(put.cancelled).toBe(true);
    expect(fixture.componentInstance.submission().status).toBe('idle');
    http.expectOne('/api/admin/employees/43').flush({ data: { ...TEST_EMPLOYEE_DETAILS, id: 43 } });
    render();
    expect(fixture.componentInstance.employeeForm.enabled).toBe(true);
    expect(element().querySelector('.success-panel')).toBeNull();
  });

  it('EU10 should cancel PUT on component destruction', () => {
    loadEmployee();
    submit();
    const put = http.expectOne('/api/employees/42');
    fixture.destroy();
    expect(put.cancelled).toBe(true);
  });

  it.each(['logout', 'permission', 'identity'])(
    'EU11 should cancel PUT after %s changes', change => {
      loadEmployee();
      submit();
      const put = http.expectOne('/api/employees/42');
      if (change === 'logout') { logout(); }
      else if (change === 'permission') { role.set('MANAGER'); }
      else { version++; user.set({ ...TEST_CURRENT_USER, accountId: 2 }); }
      render();
      expect(put.cancelled).toBe(true);
      expect(fixture.componentInstance.submission().status).toBe('idle');
      expect(element().querySelector('.success-panel')).toBeNull();
      if (change === 'identity') {
        http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
      }
    }
  );

  it.each(['success', 'error'])('EU12 should discard a stale route %s before effects run', outcome => {
    loadEmployee();
    submit();
    const put = http.expectOne('/api/employees/42');
    params.next(convertToParamMap({ id: '43' }));
    if (outcome === 'success') { put.flush({ data: TEST_EMPLOYEE_DETAILS }); }
    else { put.flush({}, { status: 409, statusText: 'Conflict' }); }
    expect(fixture.componentInstance.submission().status).toBe('idle');
    render();
    http.expectOne('/api/admin/employees/43').flush({ data: { ...TEST_EMPLOYEE_DETAILS, id: 43 } });
    render();
    expect(element().querySelector('.save-error')).toBeNull();
    expect(element().querySelector('.success-panel')).toBeNull();
  });

  it.each(['success', 'error'])('EU13 should discard an old session %s before effects run', outcome => {
    loadEmployee();
    enter('phone', '771234501');
    submit();
    const put = http.expectOne('/api/employees/42');
    version++;
    user.set({ ...TEST_CURRENT_USER, accountId: 2 });
    if (outcome === 'success') { put.flush({ data: TEST_EMPLOYEE_DETAILS }); }
    else { put.flush({}, { status: 500, statusText: 'Error' }); }
    expect(fixture.componentInstance.submission().status).toBe('idle');
    expect(logout).not.toHaveBeenCalled();
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
    expect(element().querySelector('.save-error')).toBeNull();
    expect(element().querySelector('.success-panel')).toBeNull();
  });

  it('EU14 should end the current session after confirmed self phone change', () => {
    loadEmployee();
    expect(element().querySelector('.form-notice')?.textContent).toContain('abgemeldet');
    enter('phone', '771234501');
    submit();
    expect(logout).not.toHaveBeenCalled();
    http.expectOne('/api/employees/42').flush({ data: {
      ...TEST_EMPLOYEE_DETAILS, phone: '+221771234501'
    } });
    expect(logout).toHaveBeenCalledTimes(1);
    render();
    expect(element().querySelector('form')).toBeNull();
    http.expectNone(() => true);
  });

  it('EU15 should not log out after failed self phone change', () => {
    loadEmployee();
    enter('phone', '771234501');
    submit();
    http.expectOne('/api/employees/42').flush({}, { status: 409, statusText: 'Conflict' });
    render();
    expect(logout).not.toHaveBeenCalled();
    expect(input('phone').value).toBe('771234501');
  });

  it('EU16 should not log out when another employee phone changes', () => {
    user.set({ ...TEST_CURRENT_USER, employeeId: 1 });
    loadEmployee();
    expect(element().querySelector('.form-notice')).toBeNull();
    enter('phone', '771234501');
    submit();
    http.expectOne('/api/employees/42').flush({ data: {
      ...TEST_EMPLOYEE_DETAILS, phone: '+221771234501'
    } });
    render();
    expect(logout).not.toHaveBeenCalled();
    expect(element().querySelector('.success-panel')).not.toBeNull();
  });

  it('EU17 should not log out for an unchanged already local self phone', () => {
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: {
      ...TEST_EMPLOYEE_DETAILS, phone: '771234500'
    } });
    render();
    submit();
    http.expectOne('/api/employees/42').flush({ data: TEST_EMPLOYEE });
    render();
    expect(logout).not.toHaveBeenCalled();
    expect(element().querySelector('.success-panel')).not.toBeNull();
  });

  it('EU18 should reset a successful submission when another employee loads', () => {
    loadEmployee();
    submit();
    http.expectOne('/api/employees/42').flush({ data: TEST_EMPLOYEE });
    render();
    expect(element().querySelector('.success-panel')).not.toBeNull();
    navigate('43');
    http.expectOne('/api/admin/employees/43').flush({ data: { ...TEST_EMPLOYEE_DETAILS, id: 43 } });
    render();
    expect(element().querySelector('.success-panel')).toBeNull();
    expect(element().querySelector('form')).not.toBeNull();
    expect(fixture.componentInstance.employeeForm.enabled).toBe(true);
    submit();
    http.expectOne('/api/employees/43').flush({ data: { ...TEST_EMPLOYEE, id: 43 } });
  });

  it('EU19 should reject a direct submit immediately after logout', () => {
    loadEmployee();
    version++;
    authenticated.set(false);
    user.set(null);
    fixture.componentInstance.onSubmit();
    http.expectNone(() => true);
    render();
    expect(fixture.componentInstance.employeeForm.disabled).toBe(true);
  });

  function loadOtherEmployee(): void {
    user.set({ ...TEST_CURRENT_USER, employeeId: 1 });
    loadEmployee();
  }

  function click(selector: string): void {
    element().querySelector<HTMLButtonElement>(selector)!.click();
    render();
  }

  it('ET01 should require confirmation and allow cancellation without PATCH', () => {
    loadOtherEmployee();
    click('.change-status');
    expect(element().querySelector('.status-confirmation')?.textContent).toContain('Inaktiv');
    expect(input('firstName').disabled).toBe(true);
    expect(element().querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
    http.expectNone(() => true);
    click('.cancel-status');
    expect(element().querySelector('.status-confirmation')).toBeNull();
    expect(input('firstName').disabled).toBe(false);
    http.expectNone(() => true);
  });

  it('ET02 should PATCH only the target status and reload server details before displaying it', () => {
    loadOtherEmployee();
    click('.change-status');
    click('.confirm-status');
    const patch = http.expectOne('/api/employees/42/status');
    expect(patch.request.method).toBe('PATCH');
    expect(patch.request.body).toEqual({ employmentStatus: 'INACTIVE' });
    expect(element().querySelector('.employment-status')?.textContent).toContain('Aktiv');
    http.expectNone('/api/admin/employees/42');
    patch.flush({ data: TEST_EMPLOYEE });
    const get = http.expectOne('/api/admin/employees/42');
    expect(get.request.method).toBe('GET');
    render();
    expect(element().querySelector('form')).toBeNull();
    expect(element().querySelector('[role="status"]')?.textContent).toContain('gespeichert');
    get.flush({ data: { ...TEST_EMPLOYEE_DETAILS, employmentStatus: 'INACTIVE' } });
    render();
    expect(element().querySelector('.employment-status')?.textContent).toContain('Inaktiv');
    expect(element().querySelector('.change-status')?.textContent).toContain('Auf Aktiv setzen');
    expect(fixture.componentInstance.employeeForm.enabled).toBe(true);
    expect(logout).not.toHaveBeenCalled();
  });

  it('ET03 should activate an inactive employee using PATCH', () => {
    user.set({ ...TEST_CURRENT_USER, employeeId: 1 });
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: {
      ...TEST_EMPLOYEE_DETAILS, employmentStatus: 'INACTIVE'
    } });
    render();
    click('.change-status');
    click('.confirm-status');
    const patch = http.expectOne('/api/employees/42/status');
    expect(patch.request.body).toEqual({ employmentStatus: 'ACTIVE' });
    patch.flush({ data: TEST_EMPLOYEE });
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
    expect(element().querySelector('.employment-status')?.textContent).toContain('Aktiv');
  });

  it('ET04 should trust the refreshed status instead of assuming the requested value', () => {
    loadOtherEmployee();
    click('.change-status');
    click('.confirm-status');
    http.expectOne('/api/employees/42/status').flush({ data: TEST_EMPLOYEE });
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
    expect(element().querySelector('.employment-status')?.textContent).toContain('Aktiv');
    expect(element().querySelector('.change-status')?.textContent).toContain('Auf Inaktiv setzen');
  });

  it('ET05 should prevent duplicate PATCH and concurrent PUT', () => {
    loadOtherEmployee();
    click('.change-status');
    fixture.componentInstance.onSubmit();
    click('.confirm-status');
    const patch = http.expectOne('/api/employees/42/status');
    fixture.componentInstance.confirmStatusChange();
    fixture.componentInstance.requestStatusChange();
    fixture.componentInstance.cancelStatusChange();
    fixture.componentInstance.onSubmit();
    http.expectNone(() => true);
    expect(fixture.componentInstance.statusChange().status).toBe('submitting');
    expect(input('firstName').disabled).toBe(true);
    patch.flush({ data: TEST_EMPLOYEE });
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
  });

  it('ET06 should block status changes when a draft is dirty without discarding it', () => {
    loadOtherEmployee();
    enter('firstName', 'Unsaved');
    expect(element().querySelector<HTMLButtonElement>('.change-status')?.disabled).toBe(true);
    fixture.componentInstance.requestStatusChange();
    fixture.componentInstance.confirmStatusChange();
    expect(fixture.componentInstance.statusChange().status).toBe('idle');
    expect(input('firstName').value).toBe('Unsaved');
    http.expectNone(() => true);
  });

  it('ET07 should prevent opening status confirmation during a PUT', () => {
    loadOtherEmployee();
    submit();
    const put = http.expectOne('/api/employees/42');
    fixture.componentInstance.requestStatusChange();
    fixture.componentInstance.confirmStatusChange();
    http.expectNone('/api/employees/42/status');
    expect(fixture.componentInstance.statusChange().status).toBe('idle');
    put.flush({ data: TEST_EMPLOYEE });
  });

  it.each([
    [400, 'Ungültige Statusänderung'], [401, 'Sitzung ist abgelaufen'],
    [403, 'Keine Berechtigung'], [404, 'Mitarbeiter nicht gefunden'],
    [409, 'Konflikt'], [500, 'nicht sicher geändert']
  ] as const)('ET08 should display HTTP %s without optimistic status or automatic retry', (status, message) => {
    loadOtherEmployee();
    click('.change-status');
    click('.confirm-status');
    http.expectOne('/api/employees/42/status').flush({}, { status, statusText: 'Test error' });
    render();
    expect(element().querySelector('.status-error')?.textContent).toContain(message);
    expect(element().querySelector('.employment-status')?.textContent).toContain('Aktiv');
    expect(input('firstName').disabled).toBe(false);
    expect(logout).not.toHaveBeenCalled();
    http.expectNone(() => true);
  });

  it('ET09 should report uncertain status persistence after a network error', () => {
    loadOtherEmployee();
    click('.change-status');
    click('.confirm-status');
    http.expectOne('/api/employees/42/status').error(new ProgressEvent('error'));
    render();
    expect(element().querySelector('.status-error')?.textContent).toContain('Keine Verbindung');
    expect(element().querySelector('.status-error')?.textContent).toContain('vor einem erneuten Versuch');
    http.expectNone(() => true);
  });

  it('ET10 should distinguish confirmed PATCH from a failed detail refresh', () => {
    loadOtherEmployee();
    click('.change-status');
    click('.confirm-status');
    http.expectOne('/api/employees/42/status').flush({ data: TEST_EMPLOYEE });
    http.expectOne('/api/admin/employees/42').flush({}, { status: 500, statusText: 'Error' });
    render();
    expect(element().querySelector('[role="alert"]')?.textContent).toContain('wurde gespeichert');
    expect(element().querySelector('[role="alert"]')?.textContent).toContain('nicht neu geladen');
    expect(element().querySelector('form')).toBeNull();
    http.expectNone(() => true);
  });

  it.each<UserRole>(['MANAGER', 'EMPLOYEE', 'ACCOUNTING', 'CUSTOMER'])(
    'ET11 should prevent confirmation after permission changes to %s', selected => {
      loadOtherEmployee();
      click('.change-status');
      role.set(selected);
      fixture.componentInstance.confirmStatusChange();
      http.expectNone(() => true);
      render();
      expect(element().querySelector('.status-panel')).toBeNull();
    }
  );

  it('ET12 should prevent status actions before loading and after logout', () => {
    fixture.componentInstance.requestStatusChange();
    fixture.componentInstance.confirmStatusChange();
    http.expectNone(() => true);
    loadOtherEmployee();
    click('.change-status');
    logout();
    fixture.componentInstance.confirmStatusChange();
    http.expectNone(() => true);
    render();
    expect(element().querySelector('.status-panel')).toBeNull();
  });

  it('ET13 should cancel PATCH on route changes and not carry its result to another employee', () => {
    loadOtherEmployee();
    click('.change-status');
    click('.confirm-status');
    const patch = http.expectOne('/api/employees/42/status');
    navigate('43');
    expect(patch.cancelled).toBe(true);
    http.expectOne('/api/admin/employees/43').flush({ data: { ...TEST_EMPLOYEE_DETAILS, id: 43 } });
    render();
    expect(fixture.componentInstance.statusChange().status).toBe('idle');
    expect(element().querySelector('.status-confirmation')).toBeNull();
  });

  it('ET14 should cancel PATCH on component destruction', () => {
    loadOtherEmployee();
    click('.change-status');
    click('.confirm-status');
    const patch = http.expectOne('/api/employees/42/status');
    fixture.destroy();
    expect(patch.cancelled).toBe(true);
  });

  it.each(['logout', 'permission', 'identity'])(
    'ET15 should cancel PATCH after %s changes', change => {
      loadOtherEmployee();
      click('.change-status');
      click('.confirm-status');
      const patch = http.expectOne('/api/employees/42/status');
      if (change === 'logout') { logout(); }
      else if (change === 'permission') { role.set('MANAGER'); }
      else { version++; user.set({ ...TEST_CURRENT_USER, accountId: 2, employeeId: 1 }); }
      render();
      expect(patch.cancelled).toBe(true);
      expect(fixture.componentInstance.statusChange().status).toBe('idle');
      if (change === 'identity') {
        http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
      }
    }
  );

  it.each(['success', 'error'])(
    'ET16 should ignore an old session PATCH %s before effects run', outcome => {
      loadEmployee();
      click('.change-status');
      click('.confirm-status');
      const patch = http.expectOne('/api/employees/42/status');
      version++;
      user.set({ ...TEST_CURRENT_USER, accountId: 2 });
      if (outcome === 'success') { patch.flush({ data: TEST_EMPLOYEE }); }
      else { patch.flush({}, { status: 409, statusText: 'Conflict' }); }
      expect(fixture.componentInstance.statusChange().status).toBe('idle');
      expect(logout).not.toHaveBeenCalled();
      render();
      http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
      render();
      expect(element().querySelector('.status-error')).toBeNull();
      http.expectNone(() => true);
    }
  );

  it('ET17 should warn and log out after a confirmed self status change without a detail GET', () => {
    loadEmployee();
    click('.change-status');
    expect(element().querySelector('.status-confirmation')?.textContent).toContain('abgemeldet');
    expect(element().querySelector('.status-confirmation')?.textContent).toContain('keine erneute Anmeldung');
    click('.confirm-status');
    expect(logout).not.toHaveBeenCalled();
    http.expectOne('/api/employees/42/status').flush({ data: TEST_EMPLOYEE });
    expect(logout).toHaveBeenCalledTimes(1);
    http.expectNone('/api/admin/employees/42');
    render();
    expect(element().querySelector('form')).toBeNull();
  });

  it('ET18 should keep the current session after a failed self status change', () => {
    loadEmployee();
    click('.change-status');
    click('.confirm-status');
    http.expectOne('/api/employees/42/status').flush({}, { status: 409, statusText: 'Conflict' });
    render();
    expect(logout).not.toHaveBeenCalled();
    expect(element().querySelector('.status-error')).not.toBeNull();
  });

  it('ET19 should cancel a stale detail refresh when the route changes', () => {
    loadOtherEmployee();
    click('.change-status');
    click('.confirm-status');
    http.expectOne('/api/employees/42/status').flush({ data: TEST_EMPLOYEE });
    const get = http.expectOne('/api/admin/employees/42');
    navigate('43');
    expect(get.cancelled).toBe(true);
    http.expectOne('/api/admin/employees/43').flush({}, { status: 500, statusText: 'Error' });
    render();
    expect(element().querySelector('[role="alert"]')?.textContent).not.toContain('wurde gespeichert');
  });

  it.each(['success', 'error'])(
    'ET20 should ignore a stale route PATCH %s before effects run', outcome => {
      loadEmployee();
      click('.change-status');
      click('.confirm-status');
      const patch = http.expectOne('/api/employees/42/status');
      params.next(convertToParamMap({ id: '43' }));
      if (outcome === 'success') { patch.flush({ data: TEST_EMPLOYEE }); }
      else { patch.flush({}, { status: 500, statusText: 'Error' }); }
      expect(logout).not.toHaveBeenCalled();
      expect(fixture.componentInstance.statusChange().status).toBe('idle');
      render();
      http.expectOne('/api/admin/employees/43').flush({ data: { ...TEST_EMPLOYEE_DETAILS, id: 43 } });
      render();
      expect(element().querySelector('.status-error')).toBeNull();
      http.expectNone(() => true);
    }
  );

  it('EA01 should require explicit confirmation and cancel without DELETE', () => {
    loadOtherEmployee();
    click('.request-archive');
    expect(element().querySelector('.archive-confirmation')?.textContent).toContain('ID 42');
    expect(element().querySelector('.archive-confirmation')?.textContent).toContain(TEST_EMPLOYEE.firstName);
    expect(input('firstName').disabled).toBe(true);
    http.expectNone(() => true);
    click('.cancel-archive');
    fixture.componentInstance.confirmArchive();
    expect(fixture.componentInstance.archive().status).toBe('idle');
    expect(input('firstName').disabled).toBe(false);
    http.expectNone(() => true);
  });

  it('EA02 should DELETE without a body and show success only after OK', () => {
    loadOtherEmployee();
    click('.request-archive');
    click('.confirm-archive');
    const request = http.expectOne('/api/employees/42');
    expect(request.request.method).toBe('DELETE');
    expect(request.request.body).toBeNull();
    expect(element().querySelector('.archive-success')).toBeNull();
    expect(element().querySelector('section')?.getAttribute('aria-busy')).toBe('true');
    request.flush({ data: 'OK' });
    render();
    expect(element().querySelector('.archive-success')?.textContent).toContain('erfolgreich archiviert');
    expect(element().querySelector('.archive-success a')?.getAttribute('href')).toBe('/employees');
    expect(element().querySelector('form')).toBeNull();
    expect(logout).not.toHaveBeenCalled();
    fixture.componentInstance.requestArchive();
    fixture.componentInstance.confirmArchive();
    fixture.componentInstance.onSubmit();
    fixture.componentInstance.requestStatusChange();
    http.expectNone(() => true);
  });

  it('EA03 should reject self-archiving in UI and direct method calls', () => {
    loadEmployee();
    expect(element().querySelector('.self-archive-notice')?.textContent).toContain('nicht selbst');
    expect(element().querySelector('.request-archive')).toBeNull();
    fixture.componentInstance.requestArchive();
    fixture.componentInstance.confirmArchive();
    http.expectNone(() => true);
    expect(fixture.componentInstance.archive().status).toBe('idle');
  });

  it('EA04 should compare employeeId rather than accountId when identifying self', () => {
    user.set({ ...TEST_CURRENT_USER, accountId: 42, employeeId: 1 });
    loadEmployee();
    click('.request-archive');
    click('.confirm-archive');
    http.expectOne('/api/employees/42').flush({ data: 'OK' });
  });

  it('EA05 should block archive when the current employee identity is unknown', () => {
    user.set({ ...TEST_CURRENT_USER, employeeId: null });
    loadEmployee();
    fixture.componentInstance.requestArchive();
    fixture.componentInstance.confirmArchive();
    expect(element().querySelector('.request-archive')).toBeNull();
    http.expectNone(() => true);
  });

  it('EA06 should preserve a dirty draft and block archive', () => {
    loadOtherEmployee();
    enter('firstName', 'Unsaved');
    expect(element().querySelector<HTMLButtonElement>('.request-archive')?.disabled).toBe(true);
    fixture.componentInstance.requestArchive();
    fixture.componentInstance.confirmArchive();
    expect(input('firstName').value).toBe('Unsaved');
    http.expectNone(() => true);
  });

  it('EA07 should block duplicate DELETE, PUT and status actions while archiving', () => {
    loadOtherEmployee();
    click('.request-archive');
    fixture.componentInstance.onSubmit();
    fixture.componentInstance.requestStatusChange();
    http.expectNone(() => true);
    click('.confirm-archive');
    const request = http.expectOne('/api/employees/42');
    fixture.componentInstance.confirmArchive();
    fixture.componentInstance.requestArchive();
    fixture.componentInstance.cancelArchive();
    fixture.componentInstance.onSubmit();
    fixture.componentInstance.requestStatusChange();
    expect(fixture.componentInstance.archive().status).toBe('submitting');
    expect(input('firstName').disabled).toBe(true);
    expect(element().querySelector<HTMLButtonElement>('.change-status')?.disabled).toBe(true);
    expect(element().querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
    http.expectNone(() => true);
    request.flush({ data: 'OK' });
  });

  it.each(['PUT', 'PATCH'])('EA08 should block archive during %s', method => {
    loadOtherEmployee();
    if (method === 'PUT') submit();
    else { click('.change-status'); click('.confirm-status'); }
    const request = http.expectOne(method === 'PUT' ? '/api/employees/42' : '/api/employees/42/status');
    fixture.componentInstance.requestArchive();
    fixture.componentInstance.confirmArchive();
    http.expectNone(() => true);
    expect(fixture.componentInstance.archive().status).toBe('idle');
    request.flush({ data: TEST_EMPLOYEE });
    if (method === 'PATCH') http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
  });

  it.each([
    [400, 'Ungültige Archivierungsanfrage'], [401, 'Sitzung ist abgelaufen'],
    [403, 'Keine Berechtigung'], [404, 'Mitarbeiter nicht gefunden'],
    [409, 'offene oder laufende Aufträge'], [500, 'nicht sicher bestätigt']
  ] as const)('EA09 should report HTTP %s and retain the employee without automatic retry', (status, message) => {
    loadOtherEmployee();
    click('.request-archive');
    click('.confirm-archive');
    http.expectOne('/api/employees/42').flush({}, { status, statusText: 'Test error' });
    render();
    expect(element().querySelector('.archive-error')?.textContent).toContain(message);
    expect(input('firstName').value).toBe(TEST_EMPLOYEE.firstName);
    expect(input('firstName').disabled).toBe(false);
    expect(element().querySelector('.archive-success')).toBeNull();
    http.expectNone(() => true);
  });

  it('EA10 should distinguish last-admin protection from open-work conflict', () => {
    loadOtherEmployee();
    click('.request-archive');
    click('.confirm-archive');
    http.expectOne('/api/employees/42').flush({ message: 'At least one enabled administrator must remain' }, {
      status: 409, statusText: 'Conflict'
    });
    render();
    expect(element().querySelector('.archive-error')?.textContent).toContain('letzte anmeldungsfähige');
  });

  it('EA11 should preserve the session when last-admin protection rejects self deactivation', () => {
    loadEmployee();
    click('.change-status');
    click('.confirm-status');
    http.expectOne('/api/employees/42/status').flush({ message: 'At least one enabled administrator must remain' }, {
      status: 409, statusText: 'Conflict'
    });
    render();
    expect(element().querySelector('.status-error')?.textContent).toContain('Administrator muss erhalten bleiben');
    expect(logout).not.toHaveBeenCalled();
    expect(input('firstName').disabled).toBe(false);
  });

  it('EA12 should explain uncertain outcome after network failure', () => {
    loadOtherEmployee();
    click('.request-archive');
    click('.confirm-archive');
    http.expectOne('/api/employees/42').error(new ProgressEvent('error'));
    render();
    expect(element().querySelector('.archive-error')?.textContent).toContain('Keine Verbindung');
    expect(element().querySelector('.archive-error')?.textContent).toContain('vor einem erneuten Versuch');
    http.expectNone(() => true);
  });

  it('EA13 should not report success for an unexpected 200 response payload', () => {
    loadOtherEmployee();
    click('.request-archive');
    click('.confirm-archive');
    http.expectOne('/api/employees/42').flush({ data: 'unexpected' });
    render();
    expect(element().querySelector('.archive-success')).toBeNull();
    expect(element().querySelector('.archive-error')?.textContent).toContain('nicht sicher bestätigt');
  });

  it('EA14 should require a new confirmation for an explicit retry', () => {
    loadOtherEmployee();
    click('.request-archive');
    click('.confirm-archive');
    http.expectOne('/api/employees/42').flush({}, { status: 409, statusText: 'Conflict' });
    render();
    fixture.componentInstance.confirmArchive();
    http.expectNone(() => true);
    click('.request-archive');
    http.expectNone(() => true);
    click('.confirm-archive');
    http.expectOne('/api/employees/42').flush({ data: 'OK' });
  });

  it.each<UserRole>(['MANAGER', 'EMPLOYEE', 'ACCOUNTING', 'CUSTOMER'])(
    'EA15 should prevent confirmation after a role change to %s', selected => {
      loadOtherEmployee();
      click('.request-archive');
      role.set(selected);
      fixture.componentInstance.confirmArchive();
      http.expectNone(() => true);
      render();
      expect(element().querySelector('.archive-panel')).toBeNull();
    }
  );

  it('EA16 should reject direct archive actions before loading and after logout', () => {
    fixture.componentInstance.requestArchive();
    fixture.componentInstance.confirmArchive();
    http.expectNone(() => true);
    loadOtherEmployee();
    click('.request-archive');
    logout();
    fixture.componentInstance.confirmArchive();
    http.expectNone(() => true);
  });

  it('EA17 should cancel DELETE on route changes', () => {
    loadOtherEmployee();
    click('.request-archive');
    click('.confirm-archive');
    const request = http.expectOne('/api/employees/42');
    navigate('43');
    expect(request.cancelled).toBe(true);
    http.expectOne('/api/admin/employees/43').flush({ data: { ...TEST_EMPLOYEE_DETAILS, id: 43 } });
    render();
    expect(fixture.componentInstance.archive().status).toBe('idle');
    expect(element().querySelector('.archive-success')).toBeNull();
  });

  it('EA18 should cancel DELETE on component destruction', () => {
    loadOtherEmployee();
    click('.request-archive');
    click('.confirm-archive');
    const request = http.expectOne('/api/employees/42');
    fixture.destroy();
    expect(request.cancelled).toBe(true);
  });

  it.each(['logout', 'permission', 'identity'])(
    'EA19 should cancel DELETE after %s changes', change => {
      loadOtherEmployee();
      click('.request-archive');
      click('.confirm-archive');
      const request = http.expectOne('/api/employees/42');
      if (change === 'logout') logout();
      else if (change === 'permission') role.set('MANAGER');
      else { version++; user.set({ ...TEST_CURRENT_USER, accountId: 2, employeeId: 1 }); }
      render();
      expect(request.cancelled).toBe(true);
      expect(fixture.componentInstance.archive().status).toBe('idle');
      if (change === 'identity') http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    }
  );

  it.each(['success', 'error'])(
    'EA20 should ignore a stale route archive %s before effects run', outcome => {
      loadOtherEmployee();
      click('.request-archive');
      click('.confirm-archive');
      const request = http.expectOne('/api/employees/42');
      params.next(convertToParamMap({ id: '43' }));
      if (outcome === 'success') request.flush({ data: 'OK' });
      else request.flush({}, { status: 500, statusText: 'Error' });
      expect(fixture.componentInstance.archive().status).toBe('idle');
      render();
      http.expectOne('/api/admin/employees/43').flush({ data: { ...TEST_EMPLOYEE_DETAILS, id: 43 } });
      render();
      expect(element().querySelector('.archive-success')).toBeNull();
      expect(element().querySelector('.archive-error')).toBeNull();
    }
  );

  it.each(['success', 'error'])(
    'EA21 should ignore an old session archive %s before effects run', outcome => {
      loadOtherEmployee();
      click('.request-archive');
      click('.confirm-archive');
      const request = http.expectOne('/api/employees/42');
      version++;
      user.set({ ...TEST_CURRENT_USER, accountId: 2, employeeId: 1 });
      if (outcome === 'success') request.flush({ data: 'OK' });
      else request.flush({}, { status: 500, statusText: 'Error' });
      expect(fixture.componentInstance.archive().status).toBe('idle');
      render();
      http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
      render();
      expect(element().querySelector('.archive-success')).toBeNull();
      expect(element().querySelector('.archive-error')).toBeNull();
      expect(logout).not.toHaveBeenCalled();
    }
  );

  it('EE01 should load administrative details with GET and display loading first', () => {
    render();
    expect(element().querySelector('[role="status"]')?.textContent).toContain('werden geladen');
    expect(element().querySelector('section')?.getAttribute('aria-busy')).toBe('true');
    expect(element().querySelector('form')).toBeNull();
    const request = http.expectOne('/api/admin/employees/42');
    expect(request.request.method).toBe('GET');
    request.flush({ data: { ...TEST_EMPLOYEE_DETAILS, email: 'test@example.com' } });
    render();
    expect(input('firstName').value).toBe(TEST_EMPLOYEE_DETAILS.firstName);
    expect(input('lastName').value).toBe(TEST_EMPLOYEE_DETAILS.lastName);
    expect(input('phone').value).toBe('771234500');
    expect(input('email').value).toBe('test@example.com');
    expect(input('jobTitle').value).toBe('Reception');
    expect(element().querySelector('.employment-status')?.textContent).toContain('Aktiv');
    expect(element().querySelector('section')?.getAttribute('aria-busy')).toBe('false');
    expect(element().querySelectorAll('form input')).toHaveLength(5);
    http.expectNone('/api/employees/42');
  });

  it('EE02 should display nullable fields and inactive status', () => {
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: {
      ...TEST_EMPLOYEE_DETAILS, email: null, jobTitle: null, employmentStatus: 'INACTIVE'
    } });
    render();
    expect(input('email').value).toBe('');
    expect(input('jobTitle').value).toBe('');
    expect(element().querySelector('.employment-status')?.textContent).toContain('Inaktiv');
  });

  it.each([null, '', '0', '-1', '42abc', '1e2', '9007199254740992'])(
    'EE03 should reject invalid ID %s without any request', id => {
      params.next(convertToParamMap(id === null ? {} : { id }));
      render();
      http.expectNone(() => true);
      expect(element().querySelector('[role="alert"]')?.textContent).toContain('Ungültige');
    }
  );

  it.each<UserRole>(['MANAGER', 'EMPLOYEE', 'CUSTOMER', 'ACCOUNTING'])(
    'EE04 should not request administrative details for %s', selected => {
      role.set(selected);
      render();
      http.expectNone(() => true);
      expect(element().querySelector('[role="alert"]')?.textContent).toContain('Keine Berechtigung');
    }
  );

  it('EE05 should not request data without authentication', () => {
    authenticated.set(false);
    user.set(null);
    render();
    http.expectNone(() => true);
    expect(element().querySelector('form')).toBeNull();
  });

  it.each([
    [404, 'Mitarbeiter nicht gefunden.'],
    [403, 'Keine Berechtigung zum Laden der Mitarbeiterdetails.'],
    [401, 'Deine Sitzung ist abgelaufen.'],
    [500, 'Mitarbeiterdetails konnten nicht geladen werden.']
  ] as const)('EE06 should display HTTP %s and recover on the next route ID', (status, message) => {
    render();
    http.expectOne('/api/admin/employees/42').flush({}, { status, statusText: 'Test error' });
    render();
    expect(element().querySelector('[role="alert"]')?.textContent).toContain(message);
    expect(element().querySelector('form')).toBeNull();
    navigate('43');
    http.expectOne('/api/admin/employees/43').flush({ data: { ...TEST_EMPLOYEE_DETAILS, id: 43 } });
    render();
    expect(element().querySelector('form')).not.toBeNull();
    expect(element().querySelector('[role="alert"]')).toBeNull();
  });

  it('EE07 should display a network error', () => {
    render();
    http.expectOne('/api/admin/employees/42').error(new ProgressEvent('error'));
    render();
    expect(element().querySelector('[role="alert"]')?.textContent).toContain('Keine Verbindung');
  });

  it('EE08 should cancel the old HTTP request during rapid ID changes', () => {
    render();
    const first = http.expectOne('/api/admin/employees/42');
    navigate('43');
    expect(first.cancelled).toBe(true);
    const second = http.expectOne('/api/admin/employees/43');
    navigate('44');
    expect(second.cancelled).toBe(true);
    http.expectOne('/api/admin/employees/44').flush({ data: {
      ...TEST_EMPLOYEE_DETAILS, id: 44, firstName: 'Latest'
    } });
    render();
    expect(input('firstName').value).toBe('Latest');
    expect(element().querySelector('.employee-id')?.textContent).toContain('44');
  });

  it('EE09 should hide previous details immediately when the ID changes', () => {
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
    expect(element().querySelector('form')).not.toBeNull();
    navigate('43');
    expect(element().querySelector('form')).toBeNull();
    expect(element().textContent).not.toContain(TEST_EMPLOYEE_DETAILS.phone);
    http.expectOne('/api/admin/employees/43').flush({ data: { ...TEST_EMPLOYEE_DETAILS, id: 43 } });
  });

  it('EE10 should cancel loading for an invalid ID and recover for a valid ID', () => {
    render();
    const request = http.expectOne('/api/admin/employees/42');
    navigate('invalid');
    expect(request.cancelled).toBe(true);
    expect(element().querySelector('form')).toBeNull();
    http.expectNone(() => true);
    navigate('43');
    http.expectOne('/api/admin/employees/43').flush({ data: { ...TEST_EMPLOYEE_DETAILS, id: 43 } });
  });

  it('EE11 should not reload for equivalent numeric IDs', () => {
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    navigate('0042');
    http.expectNone(() => true);
    expect(element().querySelector('form')).not.toBeNull();
  });

  it('EE12 should cancel HTTP on component destruction', () => {
    render();
    const request = http.expectOne('/api/admin/employees/42');
    fixture.destroy();
    expect(request.cancelled).toBe(true);
  });

  it('EE13 should cancel HTTP and hide details after logout', () => {
    render();
    const request = http.expectOne('/api/admin/employees/42');
    version++;
    authenticated.set(false);
    user.set(null);
    render();
    expect(request.cancelled).toBe(true);
    expect(element().querySelector('form')).toBeNull();
    expect(element().querySelector('[role="alert"]')?.textContent).toContain('Keine Berechtigung');
  });

  it('EE14 should hide loaded data after permission loss', () => {
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
    role.set('MANAGER');
    render();
    expect(element().textContent).not.toContain(TEST_EMPLOYEE_DETAILS.phone);
    expect(element().querySelector('form')).toBeNull();
    http.expectNone(() => true);
  });

  it('EE15 should replace a request when a different ADMIN session starts', () => {
    render();
    const old = http.expectOne('/api/admin/employees/42');
    version++;
    user.set({ ...TEST_CURRENT_USER, accountId: 2 });
    render();
    expect(old.cancelled).toBe(true);
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
    expect(element().querySelector('form')).not.toBeNull();
  });

  it('EE17 should hide already loaded details immediately when the ADMIN identity changes', () => {
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
    expect(fixture.componentInstance.state().status).toBe('success');

    version++;
    user.set({ ...TEST_CURRENT_USER, accountId: 2 });
    expect(fixture.componentInstance.state().status).toBe('loading');
    render();
    expect(element().querySelector('form')).toBeNull();
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
  });

  it('EE18 should cancel an in-flight request after permission loss', () => {
    render();
    const request = http.expectOne('/api/admin/employees/42');
    role.set('MANAGER');
    render();
    expect(request.cancelled).toBe(true);
    expect(element().querySelector('form')).toBeNull();
    http.expectNone(() => true);
  });

  it.each(['success', 'error'])('EE16 should discard an old session %s before effects run', outcome => {
    render();
    const request = http.expectOne('/api/admin/employees/42');
    version++;
    user.set({ ...TEST_CURRENT_USER });
    if (outcome === 'success') {
      request.flush({ data: TEST_EMPLOYEE_DETAILS });
    } else {
      request.flush({}, { status: 500, statusText: 'Test error' });
    }
    expect(fixture.componentInstance.state().status).toBe('loading');
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
  });
});
