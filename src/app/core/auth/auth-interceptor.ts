import { inject } from '@angular/core';

import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { catchError, throwError } from 'rxjs';

import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn =
  (req, next) => {

    const authService = inject(AuthService);

    const token = authService.token();

    const isApiRequest = req.url.startsWith('/api/');

    const isLoginRequest =
      req.url === '/api/auth/login' ||
      req.url === '/api/auth/customers/login';

    if (!token || !isApiRequest || isLoginRequest) {
      return next(req);
    }

    const authRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next(authRequest).pipe(
      catchError((error: HttpErrorResponse) => {

        if (
          error.status === 401 &&
          authService.token() === token
        ) {
          authService.logout();
        }

        return throwError(() => error);
      })
    );
  };