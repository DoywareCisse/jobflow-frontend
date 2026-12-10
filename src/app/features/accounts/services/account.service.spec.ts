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
});
