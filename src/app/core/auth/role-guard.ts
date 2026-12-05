import { inject } from '@angular/core';

import {
  CanActivateFn,
  Router
} from '@angular/router';

import { AuthService } from './auth.service';
import { UserRole } from './auth.models';
import { hasAllowedRole } from './access-policy';

export const roleGuard: CanActivateFn = (route) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {

    return router.createUrlTree(['/login']);
  }

  const allowedRoles =
    route.data['roles'] as
      readonly UserRole[] | undefined;

  if (
    !Array.isArray(allowedRoles) ||
    allowedRoles.length === 0
  ) {

    return router.createUrlTree(['/dashboard']);
  }

  if (
    hasAllowedRole(
      authService.role(),
      allowedRoles
    )
  ) {

    return true;
  }

  return router.createUrlTree(['/dashboard']);
};