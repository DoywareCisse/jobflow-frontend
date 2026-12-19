
import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  HttpErrorResponse
} from '@angular/common/http';

import {
  signal
} from '@angular/core';

import {
  BehaviorSubject,
  Observable,
  of,
  Subject,
  throwError
} from 'rxjs';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  EmployeeList
} from './employee-list';

import {
  EmployeeService
} from '../../services/employee.service';

import {
  EmployeeResponse,
  EmployeeDetailResponse
} from '../../models/employee.models';

import {
  AuthService
} from '../../../../core/auth/auth.service';

import {
  UserRole
} from '../../../../core/auth/auth.models';

import {
  PageResponse
} from '../../../../shared/models/page-response';

import {
  TEST_EMPLOYEE,
  TEST_EMPLOYEE_DETAILS,
  createTestPage
} from '../../testing/employee.fixtures';

import { ActivatedRoute, convertToParamMap, ParamMap, provideRouter, Router } from '@angular/router';


describe('EmployeeList', () => {

  let fixture: ComponentFixture<EmployeeList>;

  let component: EmployeeList;
  let parameters: BehaviorSubject<ParamMap>;
  let router: Router;


  const authenticated = signal(true);

  const role = signal<UserRole | null>('ADMIN');

  let sessionVersion = 1;


  const authServiceMock = {

    isAuthenticated: authenticated.asReadonly(),

    role: role.asReadonly(),

    getSessionVersion: () => sessionVersion
  };


  const employeeServiceMock = {

    findAll: vi.fn<
      (
        page?: number,
        size?: number,
        query?: string
      ) => Observable<PageResponse<EmployeeResponse>>
    >(),

    findAllDetails: vi.fn<
      (
        page?: number,
        size?: number,
        query?: string
      ) => Observable<PageResponse<EmployeeDetailResponse>>
    >()
  };


  beforeEach(async () => {

    authenticated.set(true);

    role.set('ADMIN');

    sessionVersion = 1;

    vi.resetAllMocks();


    employeeServiceMock.findAll.mockReturnValue(

      of(createTestPage([
        TEST_EMPLOYEE
      ]))
    );

    employeeServiceMock.findAllDetails.mockReturnValue(

      of(createTestPage([
        TEST_EMPLOYEE_DETAILS
      ]))
    );

    await TestBed.configureTestingModule({

      imports: [EmployeeList],

      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authServiceMock
        },

        {
          provide: EmployeeService,
          useValue: employeeServiceMock
        }
      ]

    }).compileComponents();


    parameters = new BehaviorSubject(convertToParamMap({}));
    router = TestBed.inject(Router);
    Object.defineProperty(TestBed.inject(ActivatedRoute), 'queryParamMap', {
      value: parameters.asObservable(), configurable: true
    });
    vi.spyOn(router, 'navigate').mockImplementation((_commands, extras) => {
      const merged: Record<string, unknown> = {};
      for (const key of parameters.value.keys) merged[key] = parameters.value.getAll(key);
      Object.assign(merged, extras?.queryParams);
      for (const key of Object.keys(merged)) if (merged[key] == null) delete merged[key];
      for (const key of Object.keys(merged)) {
        const value = merged[key];
        merged[key] = Array.isArray(value) ? value.map(String) : String(value);
      }
      parameters.next(convertToParamMap(merged));
      return Promise.resolve(true);
    });

    fixture = TestBed.createComponent(EmployeeList);

    component = fixture.componentInstance;
  });


  afterEach(() => {

    TestBed.resetTestingModule();
  });


  function render(): void {

    fixture.detectChanges();
  }


  function element(): HTMLElement {

    return fixture.nativeElement;
  }


  function headers(): string[] {

    return Array.from(
      element().querySelectorAll('thead th')
    ).map(header =>
      header.textContent?.trim() ?? ''
    );
  }


  function httpError(
    status: number
  ): HttpErrorResponse {

    return new HttpErrorResponse({
      status
    });
  }


  it('EL32 should link each employee to its own edit route for ADMIN', () => {
    employeeServiceMock.findAllDetails.mockReturnValue(of(createTestPage([
      TEST_EMPLOYEE_DETAILS,
      { ...TEST_EMPLOYEE_DETAILS, id: 43, firstName: 'Test' }
    ])));

    render();

    const links = element().querySelectorAll<HTMLAnchorElement>('.edit-link');
    expect(Array.from(links, link => link.getAttribute('href')))
      .toEqual(['/employees/42/edit', '/employees/43/edit']);
    expect(links[0].getAttribute('aria-label'))
      .toBe(`${TEST_EMPLOYEE_DETAILS.firstName} ${TEST_EMPLOYEE_DETAILS.lastName} bearbeiten`);
    expect(links[0].textContent?.trim()).toBe('Bearbeiten');
  });

  it.each<UserRole>(['MANAGER', 'EMPLOYEE'])(
    'EL33 should hide edit links for %s', selectedRole => {
      role.set(selectedRole);
      render();

      expect(element().querySelector('.edit-link')).toBeNull();
      expect(headers()).not.toContain('Aktion');
    }
  );

  it('EL34 should hide edit links after logout', () => {
    render();
    expect(element().querySelector('.edit-link')).not.toBeNull();

    authenticated.set(false);
    sessionVersion++;
    render();

    expect(element().querySelector('.edit-link')).toBeNull();
    expect(component.canEditEmployee()).toBe(false);
  });

  it('EL01 should create the component', () => {

    render();

    expect(component).toBeTruthy();
  });


  it('EL02 should load administrative employees for ADMIN', () => {

    render();

    expect(employeeServiceMock.findAllDetails)
      .toHaveBeenCalledExactlyOnceWith(0, 20);

    expect(employeeServiceMock.findAll)
      .not.toHaveBeenCalled();
  });


  it('EL03 should load basic employees for MANAGER', () => {

    role.set('MANAGER');

    render();

    expect(employeeServiceMock.findAll)
      .toHaveBeenCalledExactlyOnceWith(0, 20);

    expect(employeeServiceMock.findAllDetails)
      .not.toHaveBeenCalled();
  });


  it('EL04 should load basic employees for EMPLOYEE', () => {

    role.set('EMPLOYEE');

    render();

    expect(employeeServiceMock.findAll)
      .toHaveBeenCalledExactlyOnceWith(0, 20);

    expect(employeeServiceMock.findAllDetails)
      .not.toHaveBeenCalled();
  });


  it('EL05 should not load employees for an unauthorized role', () => {

    role.set('CUSTOMER');

    render();

    expect(employeeServiceMock.findAll)
      .not.toHaveBeenCalled();

    expect(employeeServiceMock.findAllDetails)
      .not.toHaveBeenCalled();

    expect(element().textContent)
      .toContain('Keine Berechtigung.');
  });


  it('EL06 should not load employees without authentication', () => {

    authenticated.set(false);

    role.set(null);

    render();

    expect(employeeServiceMock.findAll)
      .not.toHaveBeenCalled();

    expect(employeeServiceMock.findAllDetails)
      .not.toHaveBeenCalled();

    expect(element().querySelector('table'))
      .toBeNull();
  });


  it('EL07 should display the loading state', () => {

    const response$ =
      new Subject<PageResponse<EmployeeDetailResponse>>();

    employeeServiceMock.findAllDetails
      .mockReturnValue(response$);

    render();

    expect(component.loading()).toBe(true);

    expect(
      element().querySelector('.loading-state')
    ).not.toBeNull();

    expect(element().querySelector('table'))
      .toBeNull();


    response$.next(
      createTestPage([TEST_EMPLOYEE_DETAILS])
    );

    response$.complete();

    render();

    expect(component.loading()).toBe(false);

    expect(
      element().querySelector('.loading-state')
    ).toBeNull();

    expect(element().querySelector('table'))
      .not.toBeNull();
  });


  it('EL08 should disable refresh while loading', () => {

    const response$ =
      new Subject<PageResponse<EmployeeDetailResponse>>();

    employeeServiceMock.findAllDetails
      .mockReturnValue(response$);

    render();

    const button = element().querySelector(
      '.button-secondary'
    ) as HTMLButtonElement;

    expect(button.disabled).toBe(true);

    response$.next(
      createTestPage([TEST_EMPLOYEE_DETAILS])
    );

    response$.complete();

    render();

    expect(button.disabled).toBe(false);
  });


  it('EL09 should prevent duplicate requests while loading', () => {

    const response$ =
      new Subject<PageResponse<EmployeeDetailResponse>>();

    employeeServiceMock.findAllDetails
      .mockReturnValue(response$);

    render();

    component.loadEmployees();

    component.loadEmployees();

    expect(employeeServiceMock.findAllDetails)
      .toHaveBeenCalledTimes(1);

    response$.next(
      createTestPage([TEST_EMPLOYEE_DETAILS])
    );

    response$.complete();
  });


  it('EL10 should display administrative columns for ADMIN', () => {

    render();

    expect(headers()).toEqual(['ID', 'Mitarbeiter', 'Kontakt', 'Status', 'Aktion']);
  });


  it('EL11 should display basic columns for MANAGER', () => {

    role.set('MANAGER');

    render();

    expect(headers()).toEqual(['ID', 'Mitarbeiter', 'Kontakt']);
    expect(element().querySelector('.job-title')).toBeNull();
    expect(element().querySelector('.employee-email')).toBeNull();
    expect(element().querySelector('.status-badge')).toBeNull();
  });


  it('EL12 should display basic columns for EMPLOYEE', () => {

    role.set('EMPLOYEE');

    render();

    expect(headers()).toEqual(['ID', 'Mitarbeiter', 'Kontakt']);
    expect(element().querySelector('.job-title')).toBeNull();
    expect(element().querySelector('.employee-email')).toBeNull();
    expect(element().querySelector('.status-badge')).toBeNull();
  });


  it('EL13 should render employee data', () => {

    render();

    const rows = element().querySelectorAll(
      'tbody tr'
    );

    expect(rows).toHaveLength(1);

    expect(rows[0].textContent)
      .toContain(TEST_EMPLOYEE.firstName);

    expect(rows[0].textContent)
      .toContain(TEST_EMPLOYEE.lastName);

    expect(rows[0].textContent)
      .toContain(TEST_EMPLOYEE.phone);
  });


  it('EL14 should render placeholders for nullable fields', () => {

    employeeServiceMock.findAllDetails
      .mockReturnValue(

        of(createTestPage([

          {
            ...TEST_EMPLOYEE_DETAILS,
            email: null,
            jobTitle: null
          }

        ]))
      );

    render();

    expect(element().querySelector('.employee-email')?.textContent?.trim()).toBe('—');
    expect(element().querySelector('.job-title')?.textContent?.trim()).toBe('—');
  });


  it('EL15 should render active employment status', () => {

    render();

    const badge = element().querySelector(
      '.status-active'
    );

    expect(badge).not.toBeNull();

    expect(badge?.textContent?.trim())
      .toBe('Aktiv');
  });


  it('EL16 should render inactive employment status', () => {

    employeeServiceMock.findAllDetails
      .mockReturnValue(
        of(createTestPage<EmployeeDetailResponse>([
          {
            ...TEST_EMPLOYEE_DETAILS,
            employmentStatus: 'INACTIVE'
          }
        ]))
      );

    render();

    const badge = element().querySelector(
      '.status-inactive'
    );

    expect(badge).not.toBeNull();

    expect(badge?.textContent?.trim())
      .toBe('Inaktiv');
  });


  it('EL17 should display the total employee count', () => {

    employeeServiceMock.findAllDetails
      .mockReturnValue(

        of(createTestPage(
          [TEST_EMPLOYEE_DETAILS],
          0,
          20,
          45
        ))
      );

    render();

    expect(component.totalElements()).toBe(45);

    expect(
      element().querySelector('.employee-count')
        ?.textContent
    ).toContain('· 45');
  });


  it('EL18 should display one-based page numbers', () => {

    render();

    const footer = element().querySelector(
      '.table-footer'
    );

    const text = footer?.textContent
      ?.replace(/\s+/g, ' ')
      .trim();

    expect(text).toContain('Seite 1 von 1');
  });


  it('EL19 should display the empty state', () => {

    employeeServiceMock.findAllDetails
      .mockReturnValue(

        of(createTestPage<EmployeeDetailResponse>([]))
      );

    render();

    expect(component.empty()).toBe(true);

    expect(
      element().querySelector('.empty-state')
    ).not.toBeNull();

    expect(element().querySelector('table'))
      .toBeNull();

    expect(component.errorMessage()).toBeNull();
  });


  it('EL20 should display a server error', () => {

    employeeServiceMock.findAllDetails
      .mockReturnValue(

        throwError(() => httpError(500))
      );

    render();

    expect(component.loading()).toBe(false);

    expect(component.errorMessage())
      .toBe('Mitarbeiter konnten nicht geladen werden.');

    expect(
      element().querySelector('.error-state')
    ).not.toBeNull();

    expect(element().querySelector('table'))
      .toBeNull();

    expect(component.empty()).toBe(false);
  });


  it('EL21 should display a permission error for HTTP 403', () => {

    employeeServiceMock.findAllDetails
      .mockReturnValue(

        throwError(() => httpError(403))
      );

    render();

    expect(component.errorMessage())
      .toBe(
        'Keine Berechtigung zum Anzeigen der Mitarbeiter.'
      );
  });


  it('EL22 should display a connection error', () => {

    employeeServiceMock.findAllDetails
      .mockReturnValue(

        throwError(() => httpError(0))
      );

    render();

    expect(component.errorMessage())
      .toBe('Keine Verbindung zum Server.');
  });


  it('EL23 should retry after a failed request', () => {

    employeeServiceMock.findAllDetails

      .mockReturnValueOnce(

        throwError(() => httpError(500))
      )

      .mockReturnValueOnce(

        of(createTestPage([
          TEST_EMPLOYEE_DETAILS
        ]))
      );

    render();

    const retryButton = element().querySelector(
      '.retry-button'
    ) as HTMLButtonElement;

    expect(retryButton).not.toBeNull();

    retryButton.click();

    render();

    expect(employeeServiceMock.findAllDetails)
      .toHaveBeenCalledTimes(2);

    expect(component.errorMessage()).toBeNull();

    expect(element().querySelector('table'))
      .not.toBeNull();
  });


  it('EL24 should refresh the employee list', () => {

    const updatedEmployee: EmployeeDetailResponse = {

      ...TEST_EMPLOYEE_DETAILS,

      jobTitle: 'Supervisor'
    };

    employeeServiceMock.findAllDetails

      .mockReturnValueOnce(

        of(createTestPage([
          TEST_EMPLOYEE_DETAILS
        ]))
      )

      .mockReturnValueOnce(

        of(createTestPage([
          updatedEmployee
        ]))
      );

    render();

    const refreshButton = element().querySelector(
      '.button-secondary'
    ) as HTMLButtonElement;

    refreshButton.click();

    render();

    expect(employeeServiceMock.findAllDetails)
      .toHaveBeenCalledTimes(2);

    expect(component.employees())
      .toEqual([updatedEmployee]);

    expect(element().textContent)
      .toContain('Supervisor');
  });


  it('EL25 should unsubscribe when the component is destroyed', () => {

    const teardown = vi.fn();

    employeeServiceMock.findAllDetails
      .mockReturnValue(

        new Observable<
          PageResponse<EmployeeDetailResponse>
        >(() => {

          return teardown;
        })
      );

    render();

    expect(component.loading()).toBe(true);

    expect(teardown).not.toHaveBeenCalled();

    fixture.destroy();

    expect(teardown).toHaveBeenCalledTimes(1);
  });


  it('EL26 should discard a response from an old session', () => {

    const response$ =
      new Subject<PageResponse<EmployeeDetailResponse>>();

    employeeServiceMock.findAllDetails
      .mockReturnValue(response$);

    render();

    sessionVersion++;

    response$.next(
      createTestPage([TEST_EMPLOYEE_DETAILS])
    );

    response$.complete();

    render();

    expect(component.employees()).toEqual([]);

    expect(component.page()).toBeNull();

    expect(component.loading()).toBe(false);

    expect(element().querySelector('table'))
      .toBeNull();
  });


  it('EL27 should discard an error from an old session', () => {

    const response$ =
      new Subject<PageResponse<EmployeeDetailResponse>>();

    employeeServiceMock.findAllDetails
      .mockReturnValue(response$);

    render();

    sessionVersion++;

    response$.error(httpError(500));

    render();

    expect(component.errorMessage()).toBeNull();

    expect(component.loading()).toBe(false);

    expect(component.page()).toBeNull();
  });


  it('EL28 should hide loaded employee data after logout', () => {

    render();

    expect(element().querySelector('table'))
      .not.toBeNull();

    authenticated.set(false);

    role.set(null);

    sessionVersion++;

    render();

    expect(component.employees()).toEqual([]);

    expect(element().querySelector('table'))
      .toBeNull();

    expect(element().textContent)
      .not.toContain(TEST_EMPLOYEE.phone);
  });

  it('EL29 should display the create link for ADMIN', () => {

  render();

  const link = element().querySelector(
    '.create-link'
  );

  expect(link).not.toBeNull();

  expect(link?.getAttribute('href'))
    .toBe('/employees/create');
});


it('EL30 should hide the create link for MANAGER', () => {

  role.set('MANAGER');

  render();

  expect(
    element().querySelector('.create-link')
  ).toBeNull();
});


it('EL31 should hide the create link for EMPLOYEE', () => {

  role.set('EMPLOYEE');

  render();

  expect(
    element().querySelector('.create-link')
  ).toBeNull();
});

  function selectSize(size: string): void {
    const select = element().querySelector<HTMLSelectElement>('#employee-page-size')!;
    select.value = size;
    select.dispatchEvent(new Event('change'));
    render();
  }

  it('PG01 should navigate forward and backward using server page metadata', () => {
    employeeServiceMock.findAllDetails.mockImplementation((page = 0, size = 20) =>
      of(createTestPage([TEST_EMPLOYEE_DETAILS], page, size, 45)));
    render();
    expect(element().querySelector<HTMLButtonElement>('.previous-page')!.disabled).toBe(true);
    element().querySelector<HTMLButtonElement>('.next-page')!.click();
    render();
    expect(employeeServiceMock.findAllDetails).toHaveBeenLastCalledWith(1, 20);
    expect(element().querySelector('.table-footer')!.textContent).toContain('Seite 2');
    element().querySelector<HTMLButtonElement>('.previous-page')!.click();
    render();
    expect(employeeServiceMock.findAllDetails).toHaveBeenLastCalledWith(0, 20);
  });

  it('PG02 should reset to page zero when selecting a new size', () => {
    employeeServiceMock.findAllDetails.mockImplementation((page = 0, size = 20) =>
      of(createTestPage([TEST_EMPLOYEE_DETAILS], page, size, 45)));
    render();
    component.changePage(1);
    render();
    selectSize('5');
    expect(employeeServiceMock.findAllDetails).toHaveBeenLastCalledWith(0, 5);
    expect(component.pageIndex()).toBe(0);
  });

  it('PG03 should cancel obsolete requests when page size changes rapidly', () => {
    const pending = new Subject<PageResponse<EmployeeDetailResponse>>();
    employeeServiceMock.findAllDetails.mockReturnValueOnce(pending);
    render();
    expect(pending.observed).toBe(true);
    selectSize('5');
    expect(pending.observed).toBe(false);
    pending.next(createTestPage([{ ...TEST_EMPLOYEE_DETAILS, firstName: 'Obsolete' }]));
    expect(element().textContent).not.toContain('Obsolete');
    expect(employeeServiceMock.findAllDetails).toHaveBeenLastCalledWith(0, 5);
  });

  it('PG04 should preserve page and size when retrying after an error', () => {
    employeeServiceMock.findAllDetails.mockImplementation((page = 0, size = 20) =>
      of(createTestPage([TEST_EMPLOYEE_DETAILS], page, size, 45)));
    render();
    selectSize('5');
    employeeServiceMock.findAllDetails.mockReturnValueOnce(throwError(() => new HttpErrorResponse({status: 500})));
    component.changePage(1);
    render();
    element().querySelector<HTMLButtonElement>('.retry-button')!.click();
    render();
    expect(employeeServiceMock.findAllDetails).toHaveBeenLastCalledWith(1, 5);
    expect(component.errorMessage()).toBeNull();
  });

  it('PG05 should move to the last existing page after the dataset shrinks', () => {
    employeeServiceMock.findAllDetails.mockImplementation((page = 0, size = 20) =>
      of(createTestPage([TEST_EMPLOYEE_DETAILS], page, size, 45)));
    render();
    component.changePage(2);
    employeeServiceMock.findAllDetails.mockReturnValueOnce(of(createTestPage([], 2, 20, 21)));
    component.loadEmployees();
    render();
    expect(employeeServiceMock.findAllDetails).toHaveBeenLastCalledWith(1, 20);
    expect(component.pageIndex()).toBe(1);
  });

  it('PG06 should reject invalid and out-of-range navigation without requests', () => {
    render();
    const calls = employeeServiceMock.findAllDetails.mock.calls.length;
    for (const index of [-1, 0, 1, 0.5, NaN, Infinity]) component.changePage(index);
    for (const size of ['0', '101', 'invalid', '20', '5.5']) component.changePageSize(size);
    expect(employeeServiceMock.findAllDetails).toHaveBeenCalledTimes(calls);
    expect(element().querySelector<HTMLButtonElement>('.next-page')!.disabled).toBe(true);
  });

  it.each(['MANAGER', 'EMPLOYEE'] as const)('PG07 should retain basic-data authorization for %s pagination', roleValue => {
    role.set(roleValue);
    render();
    selectSize('10');
    expect(employeeServiceMock.findAll).toHaveBeenLastCalledWith(0, 10);
    expect(employeeServiceMock.findAllDetails).not.toHaveBeenCalled();
  });


  function search(value: string): void {
    const field = element().querySelector<HTMLInputElement>('#employee-search')!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
    render();
  }

  it('SR01 should debounce and trim input while cancelling the previous request immediately', () => {
    const pending = new Subject<PageResponse<EmployeeDetailResponse>>();
    employeeServiceMock.findAllDetails.mockReturnValueOnce(pending);
    render();
    vi.useFakeTimers();
    try {
      search(' Di');
      expect(pending.observed).toBe(false);
      vi.advanceTimersByTime(200);
      search(' Diop ');
      vi.advanceTimersByTime(299);
      expect(employeeServiceMock.findAllDetails).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(1);
      render();
      expect(employeeServiceMock.findAllDetails).toHaveBeenLastCalledWith(0, 20, 'Diop');
      search('Diop');
      vi.advanceTimersByTime(300);
      expect(employeeServiceMock.findAllDetails).toHaveBeenCalledTimes(2);
    } finally { vi.useRealTimers(); }
  });

  it('SR02 should clear results immediately and reset the page for a new query', () => {
    employeeServiceMock.findAllDetails.mockImplementation((page = 0, size = 20) =>
      of(createTestPage([TEST_EMPLOYEE_DETAILS], page, size, 45)));
    render(); component.changePage(1); render();
    vi.useFakeTimers();
    try {
      search('missing');
      expect(element().querySelector('tbody')).toBeNull();
      employeeServiceMock.findAllDetails.mockReturnValueOnce(of(createTestPage([])));
      vi.advanceTimersByTime(300); render();
      expect(element().querySelector('.empty-state')!.textContent).toContain('Keine Treffer');
    } finally { vi.useRealTimers(); }
  });

  it('SR03 should clear a pending debounce immediately and restore the full list', () => {
    render(); vi.useFakeTimers();
    try {
      search('Diop');
      element().querySelector<HTMLButtonElement>('.clear-search')!.click(); render();
      expect(component.searchText()).toBe('');
      expect(employeeServiceMock.findAllDetails).toHaveBeenLastCalledWith(0, 20);
      const calls = employeeServiceMock.findAllDetails.mock.calls.length;
      vi.advanceTimersByTime(400);
      expect(employeeServiceMock.findAllDetails).toHaveBeenCalledTimes(calls);
    } finally { vi.useRealTimers(); }
  });

  it('SR04 should retain the query across pagination, size changes and retries', () => {
    employeeServiceMock.findAllDetails.mockImplementation((page = 0, size = 20) =>
      of(createTestPage([TEST_EMPLOYEE_DETAILS], page, size, 45)));
    render(); vi.useFakeTimers();
    try {
      search('Diop'); vi.advanceTimersByTime(300); render();
      component.changePage(1); render();
      expect(employeeServiceMock.findAllDetails).toHaveBeenLastCalledWith(1, 20, 'Diop');
      selectSize('5');
      expect(employeeServiceMock.findAllDetails).toHaveBeenLastCalledWith(0, 5, 'Diop');
      employeeServiceMock.findAllDetails.mockReturnValueOnce(throwError(() => new HttpErrorResponse({status: 500})));
      component.loadEmployees(); render();
      element().querySelector<HTMLButtonElement>('.retry-button')!.click(); render();
      expect(employeeServiceMock.findAllDetails).toHaveBeenLastCalledWith(0, 5, 'Diop');
      expect(component.errorMessage()).toBeNull();
    } finally { vi.useRealTimers(); }
  });

  it.each(['MANAGER', 'EMPLOYEE'] as const)('SR05 should use only basic search data for %s', value => {
    role.set(value); render(); vi.useFakeTimers();
    try {
      search('Diop'); vi.advanceTimersByTime(300); render();
      expect(employeeServiceMock.findAll).toHaveBeenLastCalledWith(0, 20, 'Diop');
      expect(employeeServiceMock.findAllDetails).not.toHaveBeenCalled();
    } finally { vi.useRealTimers(); }
  });

  it('SR06 should not send a debounced search belonging to an old session', () => {
    render(); vi.useFakeTimers();
    try {
      search('Diop'); sessionVersion++;
      vi.advanceTimersByTime(300); render();
      expect(employeeServiceMock.findAllDetails).toHaveBeenCalledTimes(1);
      expect(component.page()).toBeNull();
      expect(component.loading()).toBe(false);
    } finally { vi.useRealTimers(); }
  });

  it('SR07 should dispose a pending search timer on destroy', () => {
    render(); vi.useFakeTimers();
    try {
      search('Diop'); fixture.destroy(); vi.advanceTimersByTime(300);
      expect(employeeServiceMock.findAllDetails).toHaveBeenCalledTimes(1);
    } finally { vi.useRealTimers(); }
  });

  it('UQ01 should initialize from URL query parameters with exactly one request', () => {
    parameters.next(convertToParamMap({ q: 'Diop', page: '2', size: '5' }));
    employeeServiceMock.findAllDetails.mockReturnValue(of(createTestPage([TEST_EMPLOYEE_DETAILS], 2, 5, 15)));
    render();
    expect(employeeServiceMock.findAllDetails).toHaveBeenCalledExactlyOnceWith(2, 5, 'Diop');
    expect(component.searchText()).toBe('Diop');
    expect(element().querySelector<HTMLSelectElement>('#employee-page-size')!.value).toBe('5');
  });

  it('UQ02 should canonicalize invalid URLs without duplicate HTTP requests', () => {
    parameters.next(convertToParamMap({ q: '   ', page: '-1', size: '500', other: 'preserved' }));
    render();
    expect(employeeServiceMock.findAllDetails).toHaveBeenCalledExactlyOnceWith(0, 20);
    expect(router.navigate).toHaveBeenCalledWith([], expect.objectContaining({ replaceUrl: true }));
    expect(parameters.value.get('other')).toBe('preserved');
    expect(parameters.value.has('page')).toBe(false);
    expect(parameters.value.has('q')).toBe(false);
    expect(parameters.value.has('size')).toBe(false);
  });

  it('UQ03 should cancel a pending draft when URL navigation restores a prior filter', () => {
    render(); vi.useFakeTimers();
    try {
      search('Uncommitted');
      parameters.next(convertToParamMap({ q: 'Restored', size: '10' })); render();
      expect(component.searchText()).toBe('Restored');
      expect(employeeServiceMock.findAllDetails).toHaveBeenLastCalledWith(0, 10, 'Restored');
      const calls = employeeServiceMock.findAllDetails.mock.calls.length;
      vi.advanceTimersByTime(300);
      expect(employeeServiceMock.findAllDetails).toHaveBeenCalledTimes(calls);
    } finally { vi.useRealTimers(); }
  });

  it('UQ04 should keep refresh and retry out of browser history', () => {
    render(); component.loadEmployees();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(employeeServiceMock.findAllDetails).toHaveBeenCalledTimes(2);
  });

  it('UQ05 should correct missing pages using replaceUrl', () => {
    employeeServiceMock.findAllDetails.mockImplementation((page = 0, size = 20) =>
      of(createTestPage(page === 9 ? [] : [TEST_EMPLOYEE_DETAILS], page, size, 21)));
    parameters.next(convertToParamMap({ page: '9' })); render();
    expect(component.pageIndex()).toBe(1);
    expect(router.navigate).toHaveBeenCalledWith([], expect.objectContaining({
      queryParams: { q: null, page: 1, size: null }, replaceUrl: true
    }));
    expect(employeeServiceMock.findAllDetails).toHaveBeenCalledTimes(2);
  });

  it('UQ06 should recover a rejected navigation without requesting unapplied parameters', async () => {
    render();
    vi.mocked(router.navigate).mockResolvedValueOnce(false);
    selectSize('5'); await Promise.resolve(); render();
    expect(component.pageSize()).toBe(20);
    expect(component.errorMessage()).toContain('Navigation');
    expect(employeeServiceMock.findAllDetails).toHaveBeenCalledTimes(1);
    component.loadEmployees(); render();
    expect(component.errorMessage()).toBeNull();
    expect(employeeServiceMock.findAllDetails).toHaveBeenLastCalledWith(0, 20);
  });

  it('UQ07 should not overwrite a corrected page with an older canonicalization', () => {
    employeeServiceMock.findAllDetails.mockImplementation((page = 0, size = 20) =>
      of(createTestPage(page === 9 ? [] : [TEST_EMPLOYEE_DETAILS], page, size, 21)));
    parameters.next(convertToParamMap({ page: '0009' })); render();
    expect(component.pageIndex()).toBe(1);
    expect(parameters.value.get('page')).toBe('1');
    expect(employeeServiceMock.findAllDetails).toHaveBeenCalledTimes(2);
  });
});
