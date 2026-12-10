import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { ApiResponse } from '../../../shared/models/api-response';
import { PageResponse } from '../../../shared/models/page-response';
import { AccountResponse, AccountCandidate, AccountCreateRequest, AccountCreatedResponse, AccountStatus } from '../models/account.models';

@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly http = inject(HttpClient);

  findAll(page = 0, size = 20, query = ''): Observable<PageResponse<AccountResponse>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (query.trim()) params = params.set('q', query.trim());
    return this.http.get<ApiResponse<PageResponse<AccountResponse>>>('/api/accounts/employees', { params })
      .pipe(map(response => response.data));
  }

  candidates(page = 0, size = 20): Observable<PageResponse<AccountCandidate>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<AccountCandidate>>>('/api/accounts/employees/candidates', { params })
      .pipe(map(response => response.data));
  }

  create(request: AccountCreateRequest): Observable<AccountCreatedResponse> {
    return this.http.post<ApiResponse<AccountCreatedResponse>>('/api/accounts/employees', request)
      .pipe(map(response => response.data));
  }

  updateStatus(id: number, status: AccountStatus): Observable<void> {
    return this.http.put<void>(`/api/accounts/${id}/status`, { status });
  }
}
