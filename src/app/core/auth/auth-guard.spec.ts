import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
  UrlTree,
  provideRouter
} from '@angular/router';

import {
  describe,
  it,
  expect,
  beforeEach
} from 'vitest';

import { authGuard } from './auth-guard';
import { AuthService } from './auth.service';

describe('AuthGuard', () => {

  const isAuthenticated = signal(false);

  const authServiceMock = {
    isAuthenticated: isAuthenticated.asReadonly()
  };

  let router: Router;

  beforeEach(() => {

    isAuthenticated.set(false);

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authServiceMock
        }
      ]
    });

    router = TestBed.inject(Router);

  });

  function executeGuard() {

    return TestBed.runInInjectionContext(() =>
      authGuard(
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot
      )
    );

  }

  it('should allow authenticated users', () => {

    // Arrange
    isAuthenticated.set(true);

    // Act
    const result = executeGuard();

    // Assert
    expect(result).toBe(true);

  });

  it('should redirect unauthenticated users to login', () => {

    // Arrange
    isAuthenticated.set(false);

    // Act
    const result = executeGuard();

    // Assert
    expect(result).toBeInstanceOf(UrlTree);

    expect(
      router.serializeUrl(result as UrlTree)
    ).toBe('/login');

  });

});