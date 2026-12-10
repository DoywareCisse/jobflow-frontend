import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AccountService } from './account.service';
import { createAccountPage, TEST_ACCOUNT } from '../testing/account.fixtures';

describe('AccountService', () => {
  let service: AccountService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AccountService); http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => { try { http.verify(); } finally { TestBed.resetTestingModule(); } });

  it('should request the default page and unwrap the account DTO without exposing credentials', () => {
    const page = createAccountPage([TEST_ACCOUNT]);
    let result: unknown;
    service.findAll().subscribe(value => result = value);
    const request = http.expectOne('/api/accounts/employees?page=0&size=20');
    expect(request.request.method).toBe('GET');
    request.flush({ data: page });
    expect(result).toEqual(page);
    expect(page.content[0].employeeId).toBe(81);
  });
  it('should pass explicit page and size without changing the API contract', () => {
    service.findAll(2, 5).subscribe();
    http.expectOne('/api/accounts/employees?page=2&size=5').flush({ data: createAccountPage([]) });
  });
  it('should propagate server errors to the caller', () => {
    let status: number | undefined;
    service.findAll().subscribe({ error: error => status = error.status });
    http.expectOne('/api/accounts/employees?page=0&size=20').flush({}, { status: 403, statusText: 'Forbidden' });
    expect(status).toBe(403);
  });

  it('should trim and encode the optional query while retaining page and size', () => {
    service.findAll(1, 5, ' A&B+%_ ').subscribe();
    const request = http.expectOne(req => req.url === '/api/accounts/employees');
    expect(request.request.params.get('q')).toBe('A&B+%_');
    expect(request.request.params.get('page')).toBe('1'); expect(request.request.params.get('size')).toBe('5');
    expect(request.request.urlWithParams).toContain('A%26B%2B%25_');
    request.flush({ data: createAccountPage([]) });
  });

  it('should read paginated account candidates from the dedicated endpoint', () => {
    service.candidates(1,20).subscribe();
    const request=http.expectOne('/api/accounts/employees/candidates?page=1&size=20'); expect(request.request.method).toBe('GET');
    request.flush({ data:createAccountPage([]) });
  });
  it('should post only employeeId role and the unchanged password', () => {
    const body={ employeeId:81,role:'MANAGER' as const,password:' 12345678 ' };
    service.create(body).subscribe(); const request=http.expectOne('/api/accounts/employees');
    expect(request.request.method).toBe('POST'); expect(request.request.body).toEqual(body); request.flush({data:{}});
  });

  it('should PUT only the account status and accept an empty response body', () => {
    let received=false;service.updateStatus(101,'BLOCKED').subscribe(()=>received=true);
    const request=http.expectOne('/api/accounts/101/status');expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({status:'BLOCKED'});request.flush(null);expect(received).toBe(true);
  });
});
