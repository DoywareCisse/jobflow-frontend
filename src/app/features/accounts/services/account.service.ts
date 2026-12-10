import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { ApiResponse } from '../../../shared/models/api-response';
import { PageResponse } from '../../../shared/models/page-response';
import { AccountResponse } from '../models/account.models';

@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly http = inject(HttpClient);

  findAll(page = 0, size = 20): Observable<PageResponse<AccountResponse>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<AccountResponse>>>('/api/accounts/employees', { params })
      .pipe(map(response => response.data));
  }
}
