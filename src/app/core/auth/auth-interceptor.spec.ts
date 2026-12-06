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
  describe,
  it,
  expect,
  beforeEach,
  afterEach
} from 'vitest';

import { authInterceptor } from './auth-interceptor';
import { AuthService } from './auth.service';
import { TEST_CURRENT_USER } from './testing/auth.fixtures';

describe('AuthInterceptor', () => {

  let http: HttpClient;
  let httpTesting: HttpTestingController;
  let authService: AuthService;

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([authInterceptor])
        ),
        provideHttpClientTesting()
      ]
    });

    http = TestBed.inject(HttpClient);

    httpTesting = TestBed.inject(
      HttpTestingController
    );

    authService = TestBed.inject(AuthService);

  });

function login(token = 'test-jwt'): void {

  authService.login({
    loginPhone: '771234500',
    password: 'TestPassword123!'
  }).subscribe();

  httpTesting.expectOne('/api/auth/login')
    .flush({
      data: { token }
    });

  const meRequest =
    httpTesting.expectOne('/api/auth/me');

  expect(
    meRequest.request.headers.get('Authorization')
  ).toBe(`Bearer ${token}`);

  meRequest.flush({
    data: TEST_CURRENT_USER
  });
}

  
  it('should add bearer token to protected requests', () => {

    // Arrange
    login();

    // Act
    http.get('/api/invoices').subscribe();

    const request = httpTesting.expectOne('/api/invoices');

    // Assert
    expect(
      request.request.headers.get('Authorization')
    ).toBe('Bearer test-jwt');

    request.flush({ data: [] });

  });


  it('should not add bearer token to staff login', () => {

    login();

    http.post('/api/auth/login', {
      loginPhone: '771234501',
      password: 'AnotherPassword123!'
    }).subscribe();

    const request = httpTesting.expectOne('/api/auth/login');

    expect(
      request.request.headers.has('Authorization')
    ).toBe(false);

    request.flush({
      data: {
        token: 'another-token'
      }
    });

  });

  it('should not add bearer token to customer login', () => {

    login();

    http.post('/api/auth/customers/login', {}).subscribe();

    const request = httpTesting.expectOne(
      '/api/auth/customers/login'
    );

    expect(
      request.request.headers.has('Authorization')
    ).toBe(false);

    request.flush({
      data: {
        token: 'customer-token'
      }
    });

  });

  it('should not add bearer token to external requests', () => {

    login();

    const url = 'https://example.com/api/resources';

    http.get(url).subscribe();

    const request = httpTesting.expectOne(url);

    expect(
      request.request.headers.has('Authorization')
    ).toBe(false);

    request.flush({});

  });

  it('should not add bearer token when unauthenticated', () => {

    expect(authService.token()).toBeNull();

    http.get('/api/invoices').subscribe();

    const request = httpTesting.expectOne('/api/invoices');

    expect(
      request.request.headers.has('Authorization')
    ).toBe(false);

    request.flush({ data: [] });

  });

  it('should logout when protected request returns 401', () => {

    // Arrange
    login();

    expect(authService.isAuthenticated()).toBe(true);

    let status: number | undefined;

    // Act
    http.get('/api/invoices').subscribe({
      error: (error: HttpErrorResponse) => {
        status = error.status;
      }
    });

    const request = httpTesting.expectOne('/api/invoices');

    request.flush(
      { message: 'Unauthorized' },
      {
        status: 401,
        statusText: 'Unauthorized'
      }
    );

    // Assert
    expect(status).toBe(401);
    expect(authService.token()).toBeNull();
    expect(authService.isAuthenticated()).toBe(false);

  });

  it('should keep authentication when request returns 403', () => {

    login();

    let status: number | undefined;

    http.post('/api/accounts/employees', {}).subscribe({
      error: (error: HttpErrorResponse) => {
        status = error.status;
      }
    });

    const request = httpTesting.expectOne(
      '/api/accounts/employees'
    );

    request.flush(
      { message: 'Forbidden' },
      {
        status: 403,
        statusText: 'Forbidden'
      }
    );

    expect(status).toBe(403);
    expect(authService.token()).toBe('test-jwt');
    expect(authService.isAuthenticated()).toBe(true);

  });

  it('should not logout a new session after an old request returns 401', () => {

  // Arrange: Benutzer A meldet sich an
  login('token-A');

  let status: number | undefined;

  http.get('/api/invoices').subscribe({
    error: (error: HttpErrorResponse) => {
      status = error.status;
    }
  });

  const oldRequest = httpTesting.expectOne('/api/invoices');

  expect(
    oldRequest.request.headers.get('Authorization')
  ).toBe('Bearer token-A');

  // Der Request ist noch nicht abgeschlossen.

  // Benutzer A meldet sich ab
  authService.logout();

  // Benutzer B meldet sich an
  login('token-B');

  expect(authService.token()).toBe('token-B');

  // Act: Alter Request liefert verspätet HTTP 401
  oldRequest.flush(
    { message: 'Unauthorized' },
    {
      status: 401,
      statusText: 'Unauthorized'
    }
  );

  // Assert: Benutzer B bleibt angemeldet
  expect(status).toBe(401);
  expect(authService.token()).toBe('token-B');
  expect(authService.isAuthenticated()).toBe(true);

  });

  it('should attach token while current user is loading', () => {

    authService.login({
      loginPhone: '771234500',
      password: 'TestPassword123!'
    }).subscribe();

    httpTesting.expectOne('/api/auth/login')
      .flush({
        data: { token: 'test-jwt' }
      });

    expect(authService.isAuthenticated()).toBe(false);

    const request =
      httpTesting.expectOne('/api/auth/me');

    expect(
      request.request.headers.get('Authorization')
    ).toBe('Bearer test-jwt');

    request.flush({
      data: TEST_CURRENT_USER
    });

    expect(authService.isAuthenticated()).toBe(true);
  });

  afterEach(() => {
    try {
      httpTesting.verify();
    } finally {
      // Keep subsequent tests isolated even when verification throws.
      TestBed.resetTestingModule();
    }
  });

});
