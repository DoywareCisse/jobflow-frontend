import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { ApiResponse } from '../../../shared/models/api-response';
import { PageResponse } from '../../../shared/models/page-response';
import { CustomerResponse } from '../models/customer.models';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private readonly http = inject(HttpClient);

  findAll(page = 0, size = 20): Observable<PageResponse<CustomerResponse>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<CustomerResponse>>>('/api/customers', { params })
      .pipe(map(response => response.data));
  }
  search(query: string, page = 0, size = 10): Observable<PageResponse<CustomerResponse>> {
    const params = new HttpParams().set('q', query.trim()).set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<CustomerResponse>>>('/api/customers/search', { params })
      .pipe(map(response => response.data));
  }
}
