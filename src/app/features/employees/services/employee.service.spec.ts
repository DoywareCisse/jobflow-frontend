
import { TestBed } from '@angular/core/testing';

import {
  HttpErrorResponse,
  provideHttpClient
} from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  EmployeeService
} from './employee.service';

import {
  EmployeeResponse,
  EmploymentStatusUpdateRequest
} from '../models/employee.models';

import {
  TEST_EMPLOYEE,
  TEST_EMPLOYEE_DETAILS,
  TEST_CREATE_REQUEST,
  TEST_UPDATE_REQUEST,
  createTestPage
} from '../testing/employee.fixtures';


describe('EmployeeService', () => {

  let service: EmployeeService;

  let httpTesting: HttpTestingController;


  beforeEach(() => {

    TestBed.configureTestingModule({

      providers: [

        provideHttpClient(),

        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(EmployeeService);

    httpTesting = TestBed.inject(
      HttpTestingController
    );
  });


  afterEach(() => {

    try {

      httpTesting.verify();

    } finally {

      TestBed.resetTestingModule();
    }
  });


  it('ES01 should create the service', () => {

    expect(service).toBeTruthy();
  });


  it('ES02 should not send a request without subscription', () => {

    service.findById(42);

    httpTesting.expectNone('/api/employees/42');
  });


  it('ES03 should create an employee', () => {

    const next = vi.fn();

    service.create(TEST_CREATE_REQUEST)
      .subscribe(next);

    const request =
      httpTesting.expectOne('/api/employees');

    expect(request.request.method).toBe('POST');

    expect(request.request.body)
      .toEqual(TEST_CREATE_REQUEST);

    request.flush({
      data: TEST_EMPLOYEE
    });

    expect(next)
      .toHaveBeenCalledExactlyOnceWith(
        TEST_EMPLOYEE
      );
  });


  it('ES04 should load employees with default pagination', () => {

    const next = vi.fn();

    const page = createTestPage([
      TEST_EMPLOYEE
    ]);

    service.findAll().subscribe(next);

    const request = httpTesting.expectOne(
      req => req.url === '/api/employees'
    );

    expect(request.request.method).toBe('GET');

    expect(request.request.params.get('page'))
      .toBe('0');

    expect(request.request.params.get('size'))
      .toBe('20');

    request.flush({
      data: page
    });

    expect(next)
      .toHaveBeenCalledExactlyOnceWith(page);
  });


  it('ES05 should load employees with custom pagination', () => {

    const next = vi.fn();

    const page = createTestPage(
      [TEST_EMPLOYEE],
      2,
      10,
      21
    );

    service.findAll(2, 10).subscribe(next);

    const request = httpTesting.expectOne(
      req => req.url === '/api/employees'
    );

    expect(request.request.method).toBe('GET');

    expect(request.request.params.get('page'))
      .toBe('2');

    expect(request.request.params.get('size'))
      .toBe('10');

    request.flush({
      data: page
    });

    expect(next)
      .toHaveBeenCalledExactlyOnceWith(page);
  });


  it('ES06 should find an employee by ID', () => {

    const next = vi.fn();

    service.findById(42).subscribe(next);

    const request =
      httpTesting.expectOne('/api/employees/42');

    expect(request.request.method).toBe('GET');

    request.flush({
      data: TEST_EMPLOYEE
    });

    expect(next)
      .toHaveBeenCalledExactlyOnceWith(
        TEST_EMPLOYEE
      );
  });


  it('ES07 should update an employee', () => {

    const next = vi.fn();

    service.update(42, TEST_UPDATE_REQUEST)
      .subscribe(next);

    const request =
      httpTesting.expectOne('/api/employees/42');

    expect(request.request.method).toBe('PUT');

    expect(request.request.body)
      .toEqual(TEST_UPDATE_REQUEST);

    request.flush({
      data: TEST_EMPLOYEE
    });

    expect(next)
      .toHaveBeenCalledExactlyOnceWith(
        TEST_EMPLOYEE
      );
  });


  it('ES08 should update employment status', () => {

    const next = vi.fn();

    const body: EmploymentStatusUpdateRequest = {

      employmentStatus: 'INACTIVE'
    };

    service.updateStatus(42, body)
      .subscribe(next);

    const request = httpTesting.expectOne(
      '/api/employees/42/status'
    );

    expect(request.request.method).toBe('PATCH');

    expect(request.request.body)
      .toEqual(body);

    request.flush({
      data: TEST_EMPLOYEE
    });

    expect(next)
      .toHaveBeenCalledExactlyOnceWith(
        TEST_EMPLOYEE
      );
  });


  it('ES09 should archive an employee', () => {

    const next = vi.fn();

    service.archive(42).subscribe(next);

    const request =
      httpTesting.expectOne('/api/employees/42');

    expect(request.request.method).toBe('DELETE');

    request.flush({
      data: 'OK'
    });

    expect(next)
      .toHaveBeenCalledExactlyOnceWith('OK');
  });


  it('ES10 should search employees using query parameters', () => {

    const next = vi.fn();

    const query = 'Moussa & Diop';

    const employees = [TEST_EMPLOYEE];

    service.search(query).subscribe(next);

    const request = httpTesting.expectOne(
      req => req.url === '/api/employees/search'
    );

    expect(request.request.method).toBe('GET');

    expect(request.request.params.get('q'))
      .toBe(query);

    request.flush({
      data: employees
    });

    expect(next)
      .toHaveBeenCalledExactlyOnceWith(employees);
  });


  it('ES11 should return an empty array when no employees match', () => {

    const next = vi.fn();

    service.search('Unknown').subscribe(next);

    const request = httpTesting.expectOne(
      req => req.url === '/api/employees/search'
    );

    expect(request.request.method).toBe('GET');

    expect(request.request.params.get('q'))
      .toBe('Unknown');

    request.flush({
      data: []
    });

    expect(next)
      .toHaveBeenCalledExactlyOnceWith([]);
  });


  it('ES12 should load administrative employee details', () => {

    const next = vi.fn();

    const page = createTestPage([
      TEST_EMPLOYEE_DETAILS
    ]);

    service.findAllDetails().subscribe(next);

    const request = httpTesting.expectOne(
      req => req.url === '/api/admin/employees'
    );

    expect(request.request.method).toBe('GET');

    expect(request.request.params.get('page'))
      .toBe('0');

    expect(request.request.params.get('size'))
      .toBe('20');

    request.flush({
      data: page
    });

    expect(next)
      .toHaveBeenCalledExactlyOnceWith(page);
  });


  it('ES13 should load administrative details with custom pagination', () => {

    const next = vi.fn();

    const page = createTestPage(
      [TEST_EMPLOYEE_DETAILS],
      1,
      5,
      6
    );

    service.findAllDetails(1, 5)
      .subscribe(next);

    const request = httpTesting.expectOne(
      req => req.url === '/api/admin/employees'
    );

    expect(request.request.method).toBe('GET');

    expect(request.request.params.get('page'))
      .toBe('1');

    expect(request.request.params.get('size'))
      .toBe('5');

    request.flush({
      data: page
    });

    expect(next)
      .toHaveBeenCalledExactlyOnceWith(page);
  });


  it('ES14 should find administrative employee details by ID', () => {

    const next = vi.fn();

    service.findDetailsById(42)
      .subscribe(next);

    const request = httpTesting.expectOne(
      '/api/admin/employees/42'
    );

    expect(request.request.method).toBe('GET');

    request.flush({
      data: TEST_EMPLOYEE_DETAILS
    });

    expect(next)
      .toHaveBeenCalledExactlyOnceWith(
        TEST_EMPLOYEE_DETAILS
      );
  });


  it('ES15 should return an empty employee page', () => {

    const next = vi.fn();

    const page =
      createTestPage<EmployeeResponse>([]);

    service.findAll().subscribe(next);

    const request = httpTesting.expectOne(
      req => req.url === '/api/employees'
    );

    request.flush({
      data: page
    });

    expect(next)
      .toHaveBeenCalledExactlyOnceWith(page);

    expect(next.mock.calls[0][0].content)
      .toEqual([]);

    expect(next.mock.calls[0][0].totalElements)
      .toBe(0);

    expect(next.mock.calls[0][0].empty)
      .toBe(true);
  });


  it.each([

    {
      id: 'ES16',
      status: 400,
      statusText: 'Bad Request'
    },

    {
      id: 'ES17',
      status: 401,
      statusText: 'Unauthorized'
    },

    {
      id: 'ES18',
      status: 403,
      statusText: 'Forbidden'
    },

    {
      id: 'ES19',
      status: 404,
      statusText: 'Not Found'
    },

    {
      id: 'ES20',
      status: 409,
      statusText: 'Conflict'
    },

    {
      id: 'ES21',
      status: 500,
      statusText: 'Internal Server Error'
    }

  ])(
    '$id should propagate HTTP error $status',

    ({ status, statusText }) => {

      const next = vi.fn();

      const error = vi.fn();

      const complete = vi.fn();

      service.findById(42)
        .subscribe({
          next,
          error,
          complete
        });

      const request = httpTesting.expectOne(
        '/api/employees/42'
      );

      const errorBody = {

        status: false,

        message: statusText
      };

      request.flush(errorBody, {

        status,

        statusText
      });

      expect(next).not.toHaveBeenCalled();

      expect(complete).not.toHaveBeenCalled();

      expect(error).toHaveBeenCalledTimes(1);

      expect(error.mock.calls[0][0])
        .toBeInstanceOf(HttpErrorResponse);

      expect(error.mock.calls[0][0].status)
        .toBe(status);

      expect(error.mock.calls[0][0].error)
        .toEqual(errorBody);
    }
  );


  it('ES22 should propagate network errors', () => {

    const next = vi.fn();

    const error = vi.fn();

    service.findById(42)
      .subscribe({ next, error });

    const request = httpTesting.expectOne(
      '/api/employees/42'
    );

    request.error(
      new ProgressEvent('error')
    );

    expect(next).not.toHaveBeenCalled();

    expect(error).toHaveBeenCalledTimes(1);

    expect(error.mock.calls[0][0])
      .toBeInstanceOf(HttpErrorResponse);

    expect(error.mock.calls[0][0].status)
      .toBe(0);
  });


  it('ES23 should cancel the HTTP request on unsubscribe', () => {

    const next = vi.fn();

    const error = vi.fn();

    const complete = vi.fn();

    const subscription = service.findById(42)
      .subscribe({
        next,
        error,
        complete
      });

    const request = httpTesting.expectOne(
      '/api/employees/42'
    );

    expect(request.cancelled).toBe(false);

    subscription.unsubscribe();

    expect(request.cancelled).toBe(true);

    expect(subscription.closed).toBe(true);

    expect(next).not.toHaveBeenCalled();

    expect(error).not.toHaveBeenCalled();

    expect(complete).not.toHaveBeenCalled();
  });


  it('ES24 should send a separate request for each subscription', () => {

    const first = vi.fn();

    const second = vi.fn();

    const employee$ = service.findById(42);

    employee$.subscribe(first);

    employee$.subscribe(second);

    const requests = httpTesting.match(
      '/api/employees/42'
    );

    expect(requests).toHaveLength(2);

    requests[0].flush({
      data: TEST_EMPLOYEE
    });

    requests[1].flush({
      data: TEST_EMPLOYEE
    });

    expect(first)
      .toHaveBeenCalledExactlyOnceWith(
        TEST_EMPLOYEE
      );

    expect(second)
      .toHaveBeenCalledExactlyOnceWith(
        TEST_EMPLOYEE
      );
  });

  it.each([false, true])('should encode a literal paginated query for the admin endpoint: %s', admin => {
    const result = admin ? service.findAllDetails(2, 5, '  A&B+%_  ') : service.findAll(2, 5, '  A&B+%_  ');
    result.subscribe();
    const request = httpTesting.expectOne(req => req.url === (admin ? '/api/admin/employees' : '/api/employees'));
    expect(request.request.params.get('q')).toBe('A&B+%_');
    expect(request.request.params.get('page')).toBe('2');
    expect(request.request.params.get('size')).toBe('5');
    expect(request.request.urlWithParams).toContain('A%26B%2B%25_');
    request.flush({ data: createTestPage([]) });
  });
});
