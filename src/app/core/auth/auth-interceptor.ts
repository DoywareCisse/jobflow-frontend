import { inject } from '@angular/core';

import {
  HttpErrorResponse,
  HttpInterceptorFn
} from '@angular/common/http';

import {
  catchError,
  throwError
} from 'rxjs';

import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (
  req,
  next
) => {

  const authService = inject(AuthService);

  const token = authService.token();

  const sessionVersion =
    authService.getSessionVersion();

  const isApiRequest =
    req.url.startsWith('/api/');

  const isLoginRequest =
    req.url === '/api/auth/login' ||
    req.url === '/api/auth/customers/login';

  if (
    !token ||
    !isApiRequest ||
    isLoginRequest
  ) {

    return next(req);
  }

  const isSessionInitialization =
    req.url === '/api/auth/me' &&
    authService.isAuthenticating() &&
    !authService.isAuthenticated();

  const authRequest = req.clone({

    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(authRequest).pipe(

    catchError((error: HttpErrorResponse) => {

      const belongsToCurrentSession =

        authService.getSessionVersion() ===
        sessionVersion &&
        authService.token() === token;

      if (
        error.status === 401 &&
        belongsToCurrentSession &&
        !isSessionInitialization
      ) {

        authService.logout();
      }

      return throwError(() => error);
    })
  );
};
