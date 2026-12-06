import {
  computed,
  inject,
  Injectable,
  signal
} from '@angular/core';

import { HttpClient } from '@angular/common/http';

import {
  catchError,
  defer,
  finalize,
  map,
  Observable,
  Subject,
  switchMap,
  takeUntil,
  tap,
  throwError
} from 'rxjs';

import {
  CurrentUser,
  LoginRequest,
  LoginResponse
} from './auth.models';

import { ApiResponse } from '../../shared/models/api-response';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/auth';

  private readonly tokenState =
    signal<string | null>(null);

  private readonly currentUserState =
    signal<CurrentUser | null>(null);

  private readonly authenticatingState =
    signal(false);

  private readonly loginCancelled$ =
    new Subject<void>();

  private sessionVersion = 0;

  readonly token =
    this.tokenState.asReadonly();

  readonly currentUser =
    this.currentUserState.asReadonly();

  readonly isAuthenticating =
    this.authenticatingState.asReadonly();

  readonly isAuthenticated = computed(() =>
    this.tokenState() !== null && this.currentUserState() !== null
  );

  readonly role = computed(() =>
    this.currentUserState()?.role ?? null
  );

  readonly permissions = computed<readonly string[]>(
    () => this.currentUserState()?.permissions ?? []
  );

  login(request: LoginRequest): Observable<CurrentUser> {

    return defer(() => {

      if (this.isAuthenticating()) {
        return throwError(() =>
          new Error('Login already in progress')
        );
      }

      if (this.isAuthenticated()) {
        return throwError(() =>
          new Error('User already authenticated')
        );
      }

      const version = ++this.sessionVersion;

      this.clearSession();

      this.authenticatingState.set(true);

      return this.http
        .post<ApiResponse<LoginResponse>>(
          `${this.apiUrl}/login`,
          request
        )
        .pipe(

          tap(response => {
            this.tokenState.set(response.data.token);
          }),

          switchMap(() =>
            this.http.get<ApiResponse<CurrentUser>>(
              `${this.apiUrl}/me`
            )
          ),

          map(response => response.data),

          tap(user => {
            this.currentUserState.set(user);
          }),

          catchError(error => {

            if (version === this.sessionVersion) {
              this.clearSession();
            }

            return throwError(() => error);
          }),

          takeUntil(this.loginCancelled$),

          finalize(() => {

            if (version === this.sessionVersion) {

              if (!this.isAuthenticated()) {
                this.clearSession();
              }

              this.authenticatingState.set(false);
            }
          })
        );
    });
  }

  logout(): void {

    this.sessionVersion++;

    this.clearSession();

    this.authenticatingState.set(false);

    this.loginCancelled$.next();
  }

  private clearSession(): void {

    this.currentUserState.set(null);

    this.tokenState.set(null);
  }

  getSessionVersion(): number {

    return this.sessionVersion;
  }
}