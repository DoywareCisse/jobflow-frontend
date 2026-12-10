import {
  inject,
  Injectable
} from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import {
  map,
  Observable
} from 'rxjs';

import {
  EmployeeCreateRequest,
  EmployeeDetailResponse,
  EmployeeResponse,
  EmployeeUpdateRequest,
  EmploymentStatusUpdateRequest
} from '../models/employee.models';

import {
  ApiResponse
} from '../../../shared/models/api-response';

import {
  PageResponse
} from '../../../shared/models/page-response';


@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/employees';

  private readonly adminApiUrl =
    '/api/admin/employees';

  findById(id: number): Observable<EmployeeResponse> {

    return this.http
      .get<ApiResponse<EmployeeResponse>>(`${this.apiUrl}/${id}`)
      .pipe(map(response => response.data));
  }

  findAll(page = 0, size = 20, query = ''): Observable<PageResponse<EmployeeResponse>> {

    let params = new HttpParams()
      .set('page', page)
      .set('size', size);
    if (query.trim()) params = params.set('q', query.trim());

    return this.http
      .get<ApiResponse<PageResponse<EmployeeResponse>>>(this.apiUrl, { params })
      .pipe(map(response => response.data));
  }

  create(
    request: EmployeeCreateRequest
  ): Observable<EmployeeResponse> {

    return this.http
      .post<ApiResponse<EmployeeResponse>>( this.apiUrl, request)
      .pipe(map(response => response.data));
  }

  update( id: number, request: EmployeeUpdateRequest ): Observable<EmployeeResponse> {

    return this.http
      .put<ApiResponse<EmployeeResponse>>( `${this.apiUrl}/${id}`, request)
      .pipe( map(response => response.data));
  }

updateStatus( id: number, request: EmploymentStatusUpdateRequest ): Observable<EmployeeResponse> {

    return this.http
      .patch<ApiResponse<EmployeeResponse>>( `${this.apiUrl}/${id}/status`,request)
      .pipe(map(response => response.data));
  }

  archive(id: number): Observable<string> {

    return this.http
      .delete<ApiResponse<string>>( `${this.apiUrl}/${id}`)
      .pipe( map(response => response.data));
  }

  search( query: string): Observable<EmployeeResponse[]> {

    const params = new HttpParams()
      .set('q', query);

    return this.http
      .get<ApiResponse<EmployeeResponse[]>>( `${this.apiUrl}/search`,{ params })
      .pipe(map(response => response.data));
  }

  findAllDetails(page = 0, size = 20, query = ''): Observable<PageResponse<EmployeeDetailResponse>> {

    let params = new HttpParams().set('page', page).set('size', size);
    if (query.trim()) params = params.set('q', query.trim());

    return this.http
      .get<ApiResponse<PageResponse<EmployeeDetailResponse>>>(this.adminApiUrl, { params })
      .pipe( map(response => response.data));
  }

  findDetailsById(id: number): Observable<EmployeeDetailResponse> {

    return this.http
      .get<ApiResponse<EmployeeDetailResponse>>(`${this.adminApiUrl}/${id}`)
      .pipe(map(response => response.data));
  }


}
