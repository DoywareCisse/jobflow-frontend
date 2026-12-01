import {
  inject,
  Injectable,
  signal,
  computed
} from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import {
  LoginRequest,
  LoginResponse
} from './auth.models';

import {
  ApiResponse
} from '../../shared/models/api-response';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/auth';

  private readonly tokenState = signal<string | null>(null);

  readonly token = this.tokenState.asReadonly();

  readonly isAuthenticated = computed(
    () => this.tokenState() !== null
  );

  login(
    request: LoginRequest
  ): Observable<ApiResponse<LoginResponse>> {

    return this.http.post<ApiResponse<LoginResponse>>(
      `${this.apiUrl}/login`,
      request
    ).pipe(
      tap(response => {
        this.tokenState.set(response.data.token);
      })
    );
  }

  logout(): void {
    this.tokenState.set(null);
  }
}