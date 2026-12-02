import { TestBed } from '@angular/core/testing';

import { provideHttpClient } from '@angular/common/http';

import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach
} from 'vitest';

import { AuthService } from './auth.service';

describe('AuthService', () => {

  let service: AuthService;
  let httpTesting: HttpTestingController;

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
    httpTesting.verify();
  });

  it('should initially have no token', () => {
    expect(service.token()).toBeNull();
  });

  it('should initially be unauthenticated', () => {
    expect(service.isAuthenticated()).toBe(false);
  });

  it('should send the correct login request', () => {

    const request = {
      loginPhone: '771234500',
      password: 'TestPassword123!'
    };

    service.login(request).subscribe();

    const httpRequest = httpTesting.expectOne(
      '/api/auth/login'
    );

    expect(httpRequest.request.method).toBe('POST');

    expect(httpRequest.request.body).toEqual(request);

    httpRequest.flush({
      data: {
        token: 'test-jwt'
      }
    });

  });

  it('should store the token after successful login', () => {

    // Arrange
    const request = {
      loginPhone: '771234500',
      password: 'TestPassword123!'
    };

    // Act
    service.login(request).subscribe();

    httpTesting.expectOne('/api/auth/login').flush({
      data: {
        token: 'test-jwt'
      }
    });

    // Assert
    expect(service.token()).toBe('test-jwt');

    expect(service.isAuthenticated()).toBe(true);

  });

  it('should remain unauthenticated after failed login', () => {

    const request = {
      loginPhone: '771234500',
      password: 'WrongPassword!'
    };

    let status: number | undefined;

    service.login(request).subscribe({
      error: error => {
        status = error.status;
      }
    });

    httpTesting.expectOne('/api/auth/login').flush(
      { message: 'Unauthorized' },
      {
        status: 401,
        statusText: 'Unauthorized'
      }
    );

    expect(status).toBe(401);
    expect(service.token()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);

  });

  it('should clear authentication state on logout', () => {

    // Arrange
    service.login({
      loginPhone: '771234500',
      password: 'TestPassword123!'
    }).subscribe();

    httpTesting.expectOne('/api/auth/login').flush({
      data: {
        token: 'test-jwt'
      }
    });

    expect(service.isAuthenticated()).toBe(true);

    // Act
    service.logout();

    // Assert
    expect(service.token()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);

  });

});