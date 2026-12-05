import { signal } from '@angular/core';

import { TestBed } from '@angular/core/testing';

import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter
} from '@angular/router';

import {
  beforeEach,
  describe,
  expect,
  it
} from 'vitest';

import { AuthService } from './auth.service';
import { UserRole } from './auth.models';
import { roleGuard } from './role-guard';
import { ACCESS_POLICY } from './access-policy';

describe('RoleGuard', () => {

  let router: Router;

  const authenticated = signal(false);

  const role = signal<UserRole | null>(null);

  const authServiceMock = {

    isAuthenticated:
      authenticated.asReadonly(),

    role:
      role.asReadonly()
  };

  beforeEach(() => {

    authenticated.set(false);
    role.set(null);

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

  function executeGuard(
    roles?: readonly UserRole[]
  ) {

    const route = new ActivatedRouteSnapshot();

    route.data = roles === undefined
      ? {}
      : { roles };

    return TestBed.runInInjectionContext(() =>

      roleGuard(
        route,
        {} as RouterStateSnapshot
      )
    );
  }

  function expectRedirect(
    result: unknown,
    expectedUrl: string
  ): void {

    expect(result).toBeInstanceOf(UrlTree);

    expect(
      router.serializeUrl(result as UrlTree)
    ).toBe(expectedUrl);
  }

  // RG01
  it('should redirect anonymous users to login', () => {

    const result =
      executeGuard(ACCESS_POLICY.accounts);

    expectRedirect(result, '/login');
  });

  // RG02
  it('should allow ADMIN to access accounts', () => {

    authenticated.set(true);
    role.set('ADMIN');

    expect(
      executeGuard(ACCESS_POLICY.accounts)
    ).toBe(true);
  });

  // RG03
  it('should deny account access for MANAGER', () => {

    authenticated.set(true);
    role.set('MANAGER');

    expectRedirect(
      executeGuard(ACCESS_POLICY.accounts),
      '/dashboard'
    );
  });

  // RG04
  it('should deny account access for EMPLOYEE', () => {

    authenticated.set(true);
    role.set('EMPLOYEE');

    expectRedirect(
      executeGuard(ACCESS_POLICY.accounts),
      '/dashboard'
    );
  });

  // RG05 - RG07
  it.each<UserRole>([
    'ADMIN',
    'MANAGER',
    'EMPLOYEE'
  ])(
    'should allow %s to access employees',
    userRole => {

      authenticated.set(true);
      role.set(userRole);

      expect(
        executeGuard(ACCESS_POLICY.employees)
      ).toBe(true);
    }
  );

  // RG08
  it('should deny employee access for CUSTOMER', () => {

    authenticated.set(true);
    role.set('CUSTOMER');

    expectRedirect(
      executeGuard(ACCESS_POLICY.employees),
      '/dashboard'
    );
  });

  // RG09
  it('should deny access without role configuration', () => {

    authenticated.set(true);
    role.set('ADMIN');

    expectRedirect(
      executeGuard(),
      '/dashboard'
    );
  });

  // RG10
  it('should deny access with an empty role configuration', () => {

    authenticated.set(true);
    role.set('ADMIN');

    expectRedirect(
      executeGuard([]),
      '/dashboard'
    );
  });

  // RG11
  it('should deny access when current role is missing', () => {

    authenticated.set(true);
    role.set(null);

    expectRedirect(
      executeGuard(ACCESS_POLICY.accounts),
      '/dashboard'
    );
  });
});