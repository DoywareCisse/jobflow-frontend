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

import { guestGuard } from './guest-guard';
import { AuthService } from './auth.service';

describe('GuestGuard', () => {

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
      guestGuard(
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot
      )
    );

  }

  it('should allow unauthenticated users', () => {

    isAuthenticated.set(false);

    const result = executeGuard();

    expect(result).toBe(true);

  });

  it('should redirect authenticated users to dashboard', () => {

    isAuthenticated.set(true);

    const result = executeGuard();

    expect(result).toBeInstanceOf(UrlTree);

    expect(
      router.serializeUrl(result as UrlTree)
    ).toBe('/dashboard');

  });

});