import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { signal } from '@angular/core';
import { describe, it, expect, afterEach } from 'vitest';
import { routes } from '../../app.routes';
import { AuthService } from '../../core/auth/auth.service';
import { UserRole } from '../../core/auth/auth.models';
import { roleGuard } from '../../core/auth/role-guard';
const recurring = routes
  .flatMap((r) => r.children ?? [])
  .filter((r) => r.path?.startsWith('finance/recurring-costs'));
describe('Recurring route authorization', () => {
  afterEach(() => TestBed.resetTestingModule());
  it.each<UserRole>(['ADMIN', 'MANAGER', 'ACCOUNTING', 'EMPLOYEE', 'CUSTOMER'])(
    'protects every recurring route for %s',
    (role) => {
      const currentRole = signal<UserRole>(role);
      TestBed.configureTestingModule({
        providers: [
          provideRouter([]),
          { provide: AuthService, useValue: { isAuthenticated: () => true, role: currentRole } },
        ],
      });
      expect(recurring.length).toBe(4);
      for (const route of recurring) {
        expect(route.canActivate).toContain(roleGuard);
        expect(route.canDeactivate?.length).toBe(1);
        expect(route.resolve).toBeDefined();
        const result = TestBed.runInInjectionContext(() =>
          roleGuard({ data: route.data } as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
        );
        if (role === 'ADMIN') expect(result).toBe(true);
        else expect((result as UrlTree).toString()).toBe('/dashboard');
      }
    },
  );
  it('sends anonymous users to login before showing financial content', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { isAuthenticated: () => false, role: () => null } },
      ],
    });
    const result = TestBed.runInInjectionContext(() =>
      roleGuard({ data: recurring[0].data } as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect((result as UrlTree).toString()).toBe('/login');
  });
});
