import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { ApiResponse } from '../../../shared/models/api-response';
import { JobResponse } from '../models/job.models';

@Injectable({ providedIn: 'root' })
export class JobService {
  private readonly http = inject(HttpClient);

  findAll(): Observable<JobResponse[]> {
    return this.http.get<ApiResponse<JobResponse[]>>('/api/jobs').pipe(map(response => response.data));
  }
  updateIllustration(id: number, illustrationKey: string): Observable<JobResponse> {
    return this.http.patch<ApiResponse<JobResponse>>(`/api/jobs/${id}/illustration`, { illustrationKey })
      .pipe(map(response => response.data));
  }
}
