import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { JobService } from './job.service';
import { TEST_JOB, TEST_KG_JOB } from '../testing/job.fixtures';

describe('JobService', () => {
  let service: JobService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(JobService); http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => { try { http.verify(); } finally { TestBed.resetTestingModule(); } });
  it('should GET the complete catalogue without paging and preserve the server DTOs', () => {
    let result: unknown;
    service.findAll().subscribe(value => result = value);
    const request = http.expectOne('/api/jobs');
    expect(request.request.method).toBe('GET'); expect(request.request.params.keys()).toEqual([]);
    request.flush({ data: [TEST_JOB, TEST_KG_JOB] }); expect(result).toEqual([TEST_JOB, TEST_KG_JOB]);
  });
  it('should return an empty catalogue', () => {
    let result: unknown; service.findAll().subscribe(value => result = value);
    http.expectOne('/api/jobs').flush({ data: [] }); expect(result).toEqual([]);
  });
  it('should propagate read errors without retrying', () => {
    let status: number | undefined;
    service.findAll().subscribe({ error: error => status = error.status });
    http.expectOne('/api/jobs').flush({}, { status: 403, statusText: 'Forbidden' });
    expect(status).toBe(403); http.expectNone('/api/jobs');
  });
  it('should patch only the illustration key and unwrap the job response', () => {
    let result: unknown; service.updateIllustration(12,'SHIRT').subscribe(value=>result=value);
    const request=http.expectOne('/api/jobs/12/illustration');expect(request.request.method).toBe('PATCH');expect(request.request.body).toEqual({illustrationKey:'SHIRT'});
    request.flush({data:{...TEST_JOB,illustrationKey:'SHIRT'}});expect(result).toEqual({...TEST_JOB,illustrationKey:'SHIRT'});
  });
});
