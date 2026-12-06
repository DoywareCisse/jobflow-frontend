import { TestBed } from '@angular/core/testing';

import {
  HttpErrorResponse,
  provideHttpClient
} from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { AuthService } from './auth.service';
import { LoginRequest } from './auth.models';

import {
  TEST_CURRENT_USER
} from './testing/auth.fixtures';

describe('AuthService', () => {

  let service: AuthService;
  let httpTesting: HttpTestingController;

  const credentials: LoginRequest = {
    loginPhone: '771234500',
    password: 'TestPassword123!'
  };

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AuthService);

    httpTesting = TestBed.inject(
      HttpTestingController
    );
  });

  afterEach(() => {
    try {
      httpTesting.verify();
    } finally {
      // Keep subsequent tests isolated even when verification throws.
      TestBed.resetTestingModule();
    }
  });

  function completeLogin(): void {

    service.login(credentials).subscribe();

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token: 'test-jwt' }
      });

    httpTesting.expectOne('/api/auth/me')
      .flush({
        data: TEST_CURRENT_USER
      });
  }

  // AUTH01
  it('should initialize an anonymous session', () => {

    expect(service.token()).toBeNull();

    expect(service.currentUser()).toBeNull();

    expect(service.isAuthenticated()).toBe(false);

    expect(service.isAuthenticating()).toBe(false);

    expect(service.role()).toBeNull();

    expect(service.permissions()).toEqual([]);
  });

  // AUTH02
  it('should start login only after subscription', () => {

    const login$ = service.login(credentials);

    expect(service.isAuthenticating()).toBe(false);

    httpTesting.expectNone('/api/auth/login');

    login$.subscribe();

    expect(service.isAuthenticating()).toBe(true);

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token: 'test-jwt' }
      });

    httpTesting.expectOne('/api/auth/me')
      .flush({
        data: TEST_CURRENT_USER
      });
  });

  // AUTH03
  it('should send the correct login request', () => {

    service.login(credentials).subscribe();

    const request =
      httpTesting.expectOne('/api/auth/login');

    expect(request.request.method).toBe('POST');

    expect(request.request.body).toEqual(credentials);

    request.flush({
      data: { token: 'test-jwt' }
    });

    httpTesting.expectOne('/api/auth/me')
      .flush({
        data: TEST_CURRENT_USER
      });
  });

  // AUTH04
  it('should not request current user before receiving the token', () => {

    service.login(credentials).subscribe();

    const request =
      httpTesting.expectOne('/api/auth/login');

    httpTesting.expectNone('/api/auth/me');

    request.flush({
      data: { token: 'test-jwt' }
    });

    const meRequest =
      httpTesting.expectOne('/api/auth/me');

    expect(meRequest.request.method).toBe('GET');

    meRequest.flush({
      data: TEST_CURRENT_USER
    });
  });

  // AUTH05
  it('should remain unauthenticated while loading current user', () => {

    service.login(credentials).subscribe();

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token: 'test-jwt' }
      });

    expect(service.token()).toBe('test-jwt');

    expect(service.currentUser()).toBeNull();

    expect(service.isAuthenticated()).toBe(false);

    expect(service.isAuthenticating()).toBe(true);

    httpTesting.expectOne('/api/auth/me')
      .flush({
        data: TEST_CURRENT_USER
      });
  });

  // AUTH06
  it('should initialize the complete authenticated session', () => {

    const next = vi.fn();

    service.login(credentials).subscribe(next);

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token: 'test-jwt' }
      });

    expect(next).not.toHaveBeenCalled();

    httpTesting.expectOne('/api/auth/me')
      .flush({
        data: TEST_CURRENT_USER
      });

    expect(service.token()).toBe('test-jwt');

    expect(service.currentUser())
      .toEqual(TEST_CURRENT_USER);

    expect(service.role()).toBe('ADMIN');

    expect(service.isAuthenticated()).toBe(true);

    expect(service.isAuthenticating()).toBe(false);

    expect(next)
      .toHaveBeenCalledExactlyOnceWith(TEST_CURRENT_USER);
  });

  // AUTH07
  it('should expose individual permissions', () => {

    service.login(credentials).subscribe();

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token: 'test-jwt' }
      });

    httpTesting.expectOne('/api/auth/me')
      .flush({
        data: {
          ...TEST_CURRENT_USER,
          role: 'EMPLOYEE',
          permissions: ['CUSTOMER_PHONE_CHANGE']
        }
      });

    expect(service.role()).toBe('EMPLOYEE');

    expect(service.permissions()).toEqual([
      'CUSTOMER_PHONE_CHANGE'
    ]);
  });

  // AUTH08
  it('should clear the session when login fails', () => {

    const error = vi.fn();

    service.login(credentials).subscribe({ error });

    httpTesting.expectOne('/api/auth/login')
      .flush(null, {
        status: 401,
        statusText: 'Unauthorized'
      });

    httpTesting.expectNone('/api/auth/me');

    expect(error).toHaveBeenCalledOnce();

    expect(error.mock.calls[0][0])
      .toBeInstanceOf(HttpErrorResponse);

    expect(error.mock.calls[0][0].status).toBe(401);

    expect(service.token()).toBeNull();

    expect(service.currentUser()).toBeNull();

    expect(service.isAuthenticated()).toBe(false);

    expect(service.isAuthenticating()).toBe(false);
  });

  // AUTH09
  it('should clear the partial session when current user fails', () => {

    const error = vi.fn();

    service.login(credentials).subscribe({ error });

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token: 'test-jwt' }
      });

    httpTesting.expectOne('/api/auth/me')
      .flush(null, {
        status: 500,
        statusText: 'Internal Server Error'
      });

    expect(error).toHaveBeenCalledOnce();

    expect(error.mock.calls[0][0].status).toBe(500);

    expect(service.token()).toBeNull();

    expect(service.currentUser()).toBeNull();

    expect(service.isAuthenticated()).toBe(false);

    expect(service.isAuthenticating()).toBe(false);
  });

  // AUTH10
  it('should clear all authentication state on logout', () => {

    completeLogin();

    service.logout();

    expect(service.token()).toBeNull();

    expect(service.currentUser()).toBeNull();

    expect(service.role()).toBeNull();

    expect(service.permissions()).toEqual([]);

    expect(service.isAuthenticated()).toBe(false);

    expect(service.isAuthenticating()).toBe(false);
  });

  // AUTH11
  it('should reject concurrent login attempts', () => {

    service.login(credentials).subscribe();

    const error = vi.fn();

    service.login(credentials).subscribe({ error });

    expect(error).toHaveBeenCalledOnce();

    const request =
      httpTesting.expectOne('/api/auth/login');

    request.flush({
      data: { token: 'test-jwt' }
    });

    httpTesting.expectOne('/api/auth/me')
      .flush({
        data: TEST_CURRENT_USER
      });

    expect(service.isAuthenticated()).toBe(true);
  });

  // AUTH12
  it('should cancel a pending login request on logout', () => {

    const next = vi.fn();

    service.login(credentials).subscribe(next);

    const request =
      httpTesting.expectOne('/api/auth/login');

    service.logout();

    expect(request.cancelled).toBe(true);

    expect(next).not.toHaveBeenCalled();

    httpTesting.expectNone('/api/auth/me');

    expect(service.token()).toBeNull();

    expect(service.isAuthenticated()).toBe(false);

    expect(service.isAuthenticating()).toBe(false);
  });

  // AUTH13
  it('should cancel current user initialization on logout', () => {

    const next = vi.fn();

    service.login(credentials).subscribe(next);

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token: 'test-jwt' }
      });

    const request =
      httpTesting.expectOne('/api/auth/me');

    service.logout();

    expect(request.cancelled).toBe(true);

    expect(next).not.toHaveBeenCalled();

    expect(service.token()).toBeNull();

    expect(service.currentUser()).toBeNull();

    expect(service.isAuthenticated()).toBe(false);
  });

  // AUTH14
  it('should clear partial session when subscription is cancelled', () => {

    const subscription =
      service.login(credentials).subscribe();

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token: 'test-jwt' }
      });

    const request =
      httpTesting.expectOne('/api/auth/me');

    subscription.unsubscribe();

    expect(request.cancelled).toBe(true);

    expect(service.token()).toBeNull();

    expect(service.currentUser()).toBeNull();

    expect(service.isAuthenticating()).toBe(false);
  });

  // AUTH15
  it('should allow a new login after cancellation', () => {

    service.login(credentials).subscribe();

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token: 'old-token' }
      });

    const oldRequest =
      httpTesting.expectOne('/api/auth/me');

    service.logout();

    expect(oldRequest.cancelled).toBe(true);

    completeLogin();

    expect(service.token()).toBe('test-jwt');

    expect(service.currentUser())
      .toEqual(TEST_CURRENT_USER);

    expect(service.isAuthenticated()).toBe(true);
  });

  // AUTH16
  it('should reject login while already authenticated', () => {

    completeLogin();

    const error = vi.fn();

    service.login(credentials).subscribe({ error });

    expect(error).toHaveBeenCalledOnce();

    httpTesting.expectNone('/api/auth/login');

    expect(service.isAuthenticated()).toBe(true);

    expect(service.token()).toBe('test-jwt');
  });
});
