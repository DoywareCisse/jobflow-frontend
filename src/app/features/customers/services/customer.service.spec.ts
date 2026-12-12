import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CustomerService } from './customer.service';
import { createCustomerPage, TEST_CUSTOMER } from '../testing/customer.fixtures';

describe('CustomerService', () => {
  let service: CustomerService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(CustomerService); http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => { try { http.verify(); } finally { TestBed.resetTestingModule(); } });

  it('should request the default page and unwrap the customer DTO including lowercase lastname', () => {
    const page = createCustomerPage([TEST_CUSTOMER]);
    let result: unknown;
    service.findAll().subscribe(value => result = value);
    const request = http.expectOne('/api/customers?page=0&size=20');
    expect(request.request.method).toBe('GET');
    request.flush({ data: page });
    expect(result).toEqual(page);
    expect(page.content[0].lastname).toBe('Fall');
  });
  it('should pass explicit page and size without changing the API contract', () => {
    service.findAll(2, 5).subscribe();
    http.expectOne('/api/customers?page=2&size=5').flush({ data: createCustomerPage([]) });
  });
  it('should propagate server errors to the caller', () => {
    let status: number | undefined;
    service.findAll().subscribe({ error: error => status = error.status });
    http.expectOne('/api/customers?page=0&size=20').flush({}, { status: 403, statusText: 'Forbidden' });
    expect(status).toBe(403);
  });
  it('should search customers with trimmed encoded query and explicit pagination', () => {
    let result: unknown; const page = createCustomerPage([TEST_CUSTOMER]);
    service.search(' Awa & Fall ', 2, 10).subscribe(value => result = value);
    const request = http.expectOne('/api/customers/search?q=Awa%20%26%20Fall&page=2&size=10');
    expect(request.request.method).toBe('GET');request.flush({data:page});expect(result).toEqual(page);
  });
});
