import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { EmployeeEdit } from './employee-edit';
import { AuthService } from '../../../../core/auth/auth.service';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../../../core/auth/testing/auth.fixtures';
import { TEST_EMPLOYEE_DETAILS } from '../../testing/employee.fixtures';

describe('EmployeeEdit loading', () => {
  let fixture: ComponentFixture<EmployeeEdit>;
  let http: HttpTestingController;
  let params: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  const authenticated = signal(true);
  const role = signal<UserRole | null>('ADMIN');
  const user = signal<CurrentUser | null>(TEST_CURRENT_USER);
  let version = 1;

  beforeEach(() => {
    authenticated.set(true);
    role.set('ADMIN');
    user.set(TEST_CURRENT_USER);
    version = 1;
    params = new BehaviorSubject(convertToParamMap({ id: '42' }));
    TestBed.configureTestingModule({
      imports: [EmployeeEdit],
      providers: [
        provideRouter([]), provideHttpClient(), provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { paramMap: params.asObservable() } },
        { provide: AuthService, useValue: {
          isAuthenticated: authenticated.asReadonly(), role: role.asReadonly(),
          currentUser: user.asReadonly(), getSessionVersion: () => version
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

  it('EE01 should load administrative details with GET and display loading first', () => {
    render();
    expect(element().querySelector('[role="status"]')?.textContent).toContain('werden geladen');
    expect(element().querySelector('section')?.getAttribute('aria-busy')).toBe('true');
    expect(element().querySelector('dl')).toBeNull();
    const request = http.expectOne('/api/admin/employees/42');
    expect(request.request.method).toBe('GET');
    request.flush({ data: { ...TEST_EMPLOYEE_DETAILS, email: 'test@example.com' } });
    render();
    const text = element().querySelector('dl')?.textContent;
    expect(text).toContain(TEST_EMPLOYEE_DETAILS.firstName);
    expect(text).toContain(TEST_EMPLOYEE_DETAILS.lastName);
    expect(text).toContain(TEST_EMPLOYEE_DETAILS.phone);
    expect(text).toContain('test@example.com');
    expect(text).toContain('Reception');
    expect(text).toContain('Aktiv');
    expect(element().querySelector('section')?.getAttribute('aria-busy')).toBe('false');
    expect(element().querySelector('form')).toBeNull();
    http.expectNone('/api/employees/42');
  });

  it('EE02 should display nullable fields and inactive status', () => {
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: {
      ...TEST_EMPLOYEE_DETAILS, email: null, jobTitle: null, employmentStatus: 'INACTIVE'
    } });
    render();
    const values = Array.from(element().querySelectorAll('dd'), cell => cell.textContent?.trim());
    expect(values.slice(3)).toEqual(['—', '—', 'Inaktiv']);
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
    expect(element().querySelector('dl')).toBeNull();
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
    expect(element().querySelector('dl')).toBeNull();
    navigate('43');
    http.expectOne('/api/admin/employees/43').flush({ data: { ...TEST_EMPLOYEE_DETAILS, id: 43 } });
    render();
    expect(element().querySelector('dl')).not.toBeNull();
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
    expect(element().querySelector('dl')?.textContent).toContain('Latest');
    expect(element().querySelector('.employee-id')?.textContent).toContain('44');
  });

  it('EE09 should hide previous details immediately when the ID changes', () => {
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
    expect(element().querySelector('dl')).not.toBeNull();
    navigate('43');
    expect(element().querySelector('dl')).toBeNull();
    expect(element().textContent).not.toContain(TEST_EMPLOYEE_DETAILS.phone);
    http.expectOne('/api/admin/employees/43').flush({ data: { ...TEST_EMPLOYEE_DETAILS, id: 43 } });
  });

  it('EE10 should cancel loading for an invalid ID and recover for a valid ID', () => {
    render();
    const request = http.expectOne('/api/admin/employees/42');
    navigate('invalid');
    expect(request.cancelled).toBe(true);
    expect(element().querySelector('dl')).toBeNull();
    http.expectNone(() => true);
    navigate('43');
    http.expectOne('/api/admin/employees/43').flush({ data: { ...TEST_EMPLOYEE_DETAILS, id: 43 } });
  });

  it('EE11 should not reload for equivalent numeric IDs', () => {
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    navigate('0042');
    http.expectNone(() => true);
    expect(element().querySelector('dl')).not.toBeNull();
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
    expect(element().querySelector('dl')).toBeNull();
    expect(element().querySelector('[role="alert"]')?.textContent).toContain('Keine Berechtigung');
  });

  it('EE14 should hide loaded data after permission loss', () => {
    render();
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
    render();
    role.set('MANAGER');
    render();
    expect(element().textContent).not.toContain(TEST_EMPLOYEE_DETAILS.phone);
    expect(element().querySelector('dl')).toBeNull();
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
    expect(element().querySelector('dl')).not.toBeNull();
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
    expect(element().querySelector('dl')).toBeNull();
    http.expectOne('/api/admin/employees/42').flush({ data: TEST_EMPLOYEE_DETAILS });
  });

  it('EE18 should cancel an in-flight request after permission loss', () => {
    render();
    const request = http.expectOne('/api/admin/employees/42');
    role.set('MANAGER');
    render();
    expect(request.cancelled).toBe(true);
    expect(element().querySelector('dl')).toBeNull();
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
