import { createAccountPage } from './features/accounts/testing/account.fixtures';
import { TestBed } from '@angular/core/testing';

import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import {
  Router,
  provideRouter
} from '@angular/router';

import {
  RouterTestingHarness
} from '@angular/router/testing';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { AuthService } from './core/auth/auth.service';

import {
  authInterceptor
} from './core/auth/auth-interceptor';

import {
  CurrentUser,
  LoginRequest
} from './core/auth/auth.models';

import {
  TEST_CURRENT_USER
} from './core/auth/testing/auth.fixtures';

import {
  ApplicationLayout
} from './layout/application-layout/application-layout';

import { routes } from './app.routes';

describe('Application Security Integration', () => {

  let authService: AuthService;
  let http: HttpClient;
  let httpTesting: HttpTestingController;
  let router: Router;

  const credentials: LoginRequest = {
    loginPhone: '771234500',
    password: 'TestPassword123!'
  };

  const employeeUser: CurrentUser = {
    ...TEST_CURRENT_USER,
    accountId: 2,
    employeeId: 43,
    firstName: 'Ibrahima',
    lastName: 'Ndiaye',
    role: 'EMPLOYEE',
    permissions: []
  };

  beforeEach(() => {

    TestBed.configureTestingModule({

      providers: [

        provideRouter(routes),

        provideHttpClient(
          withInterceptors([authInterceptor])
        ),

        provideHttpClientTesting()
      ]
    });

    authService = TestBed.inject(AuthService);

    http = TestBed.inject(HttpClient);

    httpTesting = TestBed.inject(
      HttpTestingController
    );

    router = TestBed.inject(Router);
  });

  afterEach(() => {

    try {
      httpTesting.verify();
    } finally {
      // Keep subsequent tests isolated even when verification throws.
      TestBed.resetTestingModule();
    }
  });

  function expectAnonymousSession(): void {

    expect(authService.token()).toBeNull();

    expect(authService.currentUser()).toBeNull();

    expect(authService.role()).toBeNull();

    expect(authService.permissions()).toEqual([]);

    expect(authService.isAuthenticated())
      .toBe(false);

    expect(authService.isAuthenticating())
      .toBe(false);
  }

  function completeLogin(
    user: CurrentUser = TEST_CURRENT_USER,
    token = 'test-jwt'
  ): void {

    authService.login(credentials).subscribe();

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token }
      });

    const request =
      httpTesting.expectOne('/api/auth/me');

    expect(request.request.method).toBe('GET');

    expect(
      request.request.headers.get('Authorization')
    ).toBe(`Bearer ${token}`);

    request.flush({
      data: user
    });

    expect(authService.isAuthenticated())
      .toBe(true);
  }

  // SECURITY TESTS HIER EINFÜGEN
  it('ST01 should authenticate only after loading current user', () => {

    const next = vi.fn();

    authService.login(credentials).subscribe(next);

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token: 'test-jwt' }
      });

    expect(authService.token()).toBe('test-jwt');

    expect(authService.currentUser()).toBeNull();

    expect(authService.isAuthenticated())
      .toBe(false);

    expect(authService.isAuthenticating())
      .toBe(true);

    expect(next).not.toHaveBeenCalled();

    const request =
      httpTesting.expectOne('/api/auth/me');

    expect(
      request.request.headers.get('Authorization')
    ).toBe('Bearer test-jwt');

    request.flush({
      data: TEST_CURRENT_USER
    });

    expect(authService.isAuthenticated())
      .toBe(true);

    expect(authService.currentUser())
      .toEqual(TEST_CURRENT_USER);

    expect(next)
      .toHaveBeenCalledExactlyOnceWith(
        TEST_CURRENT_USER
      );
  });
  
  it('ST02 should reject invalid credentials without initializing a session', () => {

    const error = vi.fn();
    const next = vi.fn();

    authService.login(credentials)
      .subscribe({ next, error });

    httpTesting.expectOne('/api/auth/login')
      .flush(null, {
        status: 401,
        statusText: 'Unauthorized'
      });

    httpTesting.expectNone('/api/auth/me');

    expect(next).not.toHaveBeenCalled();

    expect(error).toHaveBeenCalledTimes(1);

    expect(error.mock.calls[0][0].status)
      .toBe(401);

    expectAnonymousSession();
  });

  it.each([

    {
      id: 'ST03',
      status: 401,
      statusText: 'Unauthorized'
    },

    {
      id: 'ST04',
      status: 403,
      statusText: 'Forbidden'
    },

    {
      id: 'ST05',
      status: 500,
      statusText: 'Internal Server Error'
    }

  ])(
    '$id should clear partial session when current user returns $status',

    ({ status, statusText }) => {

      const next = vi.fn();
      const error = vi.fn();
      const complete = vi.fn();

      authService.login(credentials)
        .subscribe({
          next,
          error,
          complete
        });

      httpTesting.expectOne('/api/auth/login')
        .flush({
          data: { token: 'test-jwt' }
        });

      expect(authService.token())
        .toBe('test-jwt');

      httpTesting.expectOne('/api/auth/me')
        .flush(null, {
          status,
          statusText
        });

      expect(next).not.toHaveBeenCalled();

      expect(complete).not.toHaveBeenCalled();

      expect(error).toHaveBeenCalledTimes(1);

      expect(error.mock.calls[0][0])
        .toBeInstanceOf(HttpErrorResponse);

      expect(error.mock.calls[0][0].status)
        .toBe(status);

      expectAnonymousSession();
    }
  );

  it('ST06 should clear partial session after network failure', () => {  

    const error = vi.fn();

    authService.login(credentials)
      .subscribe({ error });

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token: 'test-jwt' }
      });

    httpTesting.expectOne('/api/auth/me')
      .error(
        new ProgressEvent('error')
      );

    expect(error).toHaveBeenCalledTimes(1);

    expect(error.mock.calls[0][0].status)
      .toBe(0);

    expectAnonymousSession();
  });

  it('ST07 should cancel session initialization on logout', () => {

    const next = vi.fn();
    const error = vi.fn();
    const complete = vi.fn();

    authService.login(credentials)
      .subscribe({
        next,
        error,
        complete
      });

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token: 'test-jwt' }
      });

    const request =
      httpTesting.expectOne('/api/auth/me');

    authService.logout();

    expect(request.cancelled).toBe(true);

    expect(next).not.toHaveBeenCalled();

    expect(error).not.toHaveBeenCalled();

    expect(complete).toHaveBeenCalledTimes(1);

    expectAnonymousSession();
  });

  it('ST08 should invalidate current session on protected request returning 401', () => {

    completeLogin();

    const error = vi.fn();

    http.get('/api/invoices')
      .subscribe({ error });

    const request =
      httpTesting.expectOne('/api/invoices');

    expect(
      request.request.headers.get('Authorization')
    ).toBe('Bearer test-jwt');

    request.flush(null, {
      status: 401,
      statusText: 'Unauthorized'
    });

    expect(error).toHaveBeenCalledTimes(1);

    expect(error.mock.calls[0][0].status)
      .toBe(401);

    expectAnonymousSession();
  });

  it('ST09 should preserve authenticated session on forbidden request', () => {

    completeLogin(employeeUser);

    const error = vi.fn();

    http.post('/api/accounts/employees', {})
      .subscribe({ error });

    httpTesting.expectOne('/api/accounts/employees')
      .flush(null, {
        status: 403,
        statusText: 'Forbidden'
      });

    expect(error).toHaveBeenCalledTimes(1);

    expect(error.mock.calls[0][0].status)
      .toBe(403);

    expect(authService.isAuthenticated())
      .toBe(true);

    expect(authService.token())
      .toBe('test-jwt');

    expect(authService.currentUser())
      .toEqual(employeeUser);

    expect(authService.role())
      .toBe('EMPLOYEE');
  });

  it.each([
    {
      id: 'ST10',
      oldToken: 'token-A',
      newToken: 'token-B'
    },

    {
      id: 'ST11',
      oldToken: 'same-token',
      newToken: 'same-token'
    } ])(
      '$id should preserve new session after an old request returns 401',
    ({ oldToken, newToken }) => {

      // Sitzung A
      completeLogin(
        TEST_CURRENT_USER,
        oldToken
      );

      const oldVersion =
        authService.getSessionVersion();

      const error = vi.fn();

      http.get('/api/invoices')
        .subscribe({ error });

      const oldRequest =
        httpTesting.expectOne('/api/invoices');

      expect(
        oldRequest.request.headers.get(
          'Authorization'
        )
      ).toBe(`Bearer ${oldToken}`);

      // Sitzung A beenden
      authService.logout();

      // Sitzung B
      completeLogin(
        employeeUser,
        newToken
      );

      expect(
        authService.getSessionVersion()
      ).not.toBe(oldVersion);

      // Verspätete Antwort aus Sitzung A
      oldRequest.flush(null, {
        status: 401,
        statusText: 'Unauthorized'
      });

      expect(error).toHaveBeenCalledTimes(1);

      expect(error.mock.calls[0][0].status)
        .toBe(401);

      // Sitzung B muss erhalten bleiben
      expect(authService.isAuthenticated())
        .toBe(true);

      expect(authService.token())
        .toBe(newToken);

      expect(authService.currentUser())
        .toEqual(employeeUser);

      expect(authService.role())
        .toBe('EMPLOYEE');
    }
  );

  it('ST12 should not carry permissions into the next user session', () => {

    const privilegedUser: CurrentUser = {
      ...TEST_CURRENT_USER,
      permissions: [
        'CUSTOMER_PHONE_CHANGE'
      ]
    };

    completeLogin(
      privilegedUser,
      'admin-token'
    );

    expect(authService.role())
      .toBe('ADMIN');

    expect(authService.permissions())
      .toContain('CUSTOMER_PHONE_CHANGE');

    authService.logout();

    expectAnonymousSession();

    completeLogin(
      employeeUser,
      'employee-token'
    );

    expect(authService.currentUser())
      .toEqual(employeeUser);

    expect(authService.role())
      .toBe('EMPLOYEE');

    expect(authService.permissions())
      .toEqual([]);

    expect(authService.permissions())
      .not.toContain('CUSTOMER_PHONE_CHANGE');
  });

  it('ST13 should deny account route for authenticated EMPLOYEE', async () => {

    completeLogin(
      employeeUser,
      'employee-token'
    );

    const harness =
      await RouterTestingHarness.create();

    await harness.navigateByUrl(
      '/accounts',
      ApplicationLayout
    );

    expect(authService.isAuthenticated())
      .toBe(true);

    expect(authService.role())
      .toBe('EMPLOYEE');

    expect(router.url)
      .toBe('/dashboard');

    expect(
      harness.routeNativeElement?.querySelector(
        'nav a[href="/accounts"]'
      )
    ).toBeNull();

    expect(
      harness.routeNativeElement?.querySelector(
        'app-account-list'
      )
    ).toBeNull();
  });

  it('ST14 should allow account route for authenticated ADMIN', async () => {

    completeLogin(
      TEST_CURRENT_USER,
      'admin-token'
    );

    const harness =
      await RouterTestingHarness.create();

    await harness.navigateByUrl(
      '/accounts',
      ApplicationLayout
    );

    const list = httpTesting.expectOne('/api/accounts/employees?page=0&size=20');
    expect(list.request.headers.get('Authorization')).toBe('Bearer admin-token');
    list.flush({ data: createAccountPage([]) });
    harness.detectChanges();

    expect(authService.isAuthenticated())
      .toBe(true);

    expect(authService.role())
      .toBe('ADMIN');

    expect(router.url)
      .toBe('/accounts');

    expect(
      harness.routeNativeElement?.querySelector(
        'nav a[href="/accounts"]'
      )
    ).not.toBeNull();

    expect(
      harness.routeNativeElement?.querySelector(
        'app-account-list'
      )
    ).not.toBeNull();
  });

  

});
