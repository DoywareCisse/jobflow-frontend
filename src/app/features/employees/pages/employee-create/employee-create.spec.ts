
import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  signal
} from '@angular/core';

import {
  HttpErrorResponse
} from '@angular/common/http';

import {
  provideRouter,
  Router
} from '@angular/router';

import {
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
  EmployeeCreate
} from './employee-create';

import {
  EmployeeService
} from '../../services/employee.service';

import {
  EmployeeCreateRequest,
  EmployeeResponse
} from '../../models/employee.models';

import {
  AuthService
} from '../../../../core/auth/auth.service';

import {
  UserRole
} from '../../../../core/auth/auth.models';


describe('EmployeeCreate', () => {

  let fixture: ComponentFixture<EmployeeCreate>;

  let component: EmployeeCreate;

  let router: Router;


  const authenticated = signal(true);

  const role = signal<UserRole | null>('ADMIN');

  let sessionVersion = 1;


  const validForm = {

    firstName: 'Adama',

    lastName: 'Diop',

    phone: '771234504',

    email: 'adama@example.com',

    jobTitle: 'Mitarbeiter'
  };


  const createdEmployee: EmployeeResponse = {

    id: 42,

    firstName: 'Adama',

    lastName: 'Diop',

    phone: '+221771234504'
  };


  const authServiceMock = {

    isAuthenticated: authenticated.asReadonly(),

    role: role.asReadonly(),

    getSessionVersion: () => sessionVersion
  };


  const employeeServiceMock = {

    create: vi.fn<
      (
        request: EmployeeCreateRequest
      ) => Observable<EmployeeResponse>
    >()
  };


  beforeEach(async () => {

    authenticated.set(true);

    role.set('ADMIN');

    sessionVersion = 1;

    vi.resetAllMocks();


    employeeServiceMock.create.mockReturnValue(
      of(createdEmployee)
    );


    await TestBed.configureTestingModule({

      imports: [EmployeeCreate],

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


    router = TestBed.inject(Router);


    vi.spyOn(router, 'navigate')
      .mockResolvedValue(true);


    fixture =
      TestBed.createComponent(EmployeeCreate);

    component = fixture.componentInstance;

    fixture.detectChanges();
  });


  afterEach(() => {

    try {

      vi.restoreAllMocks();

    } finally {

      TestBed.resetTestingModule();
    }
  });


  function fillForm(
    overrides: Partial<typeof validForm> = {}
  ): void {

    component.employeeForm.setValue({

      ...validForm,

      ...overrides
    });
  }


  function render(): void {

    fixture.detectChanges();
  }


  function element(): HTMLElement {

    return fixture.nativeElement;
  }


  function mockHttpError(
    status: number
  ): void {

    employeeServiceMock.create.mockReturnValue(

      throwError(() =>

        new HttpErrorResponse({
          status
        })
      )
    );
  }


  it('EC01 should create the component', () => {

    expect(component).toBeTruthy();
  });


  it('EC02 should initialize an invalid empty form', () => {

    expect(component.employeeForm.invalid)
      .toBe(true);

    expect(component.employeeForm.getRawValue())
      .toEqual({

        firstName: '',

        lastName: '',

        phone: '',

        email: '',

        jobTitle: ''
      });
  });


  it('EC03 should reject an empty form', () => {

    component.onSubmit();

    render();

    expect(employeeServiceMock.create)
      .not.toHaveBeenCalled();

    expect(
      component.employeeForm.controls.firstName.touched
    ).toBe(true);

    expect(
      element().querySelectorAll('.field-error')
    ).toHaveLength(3);
  });


  it('EC04 should reject whitespace-only first names', () => {

    fillForm({
      firstName: '   '
    });

    component.onSubmit();

    expect(
      component.employeeForm.controls.firstName
        .hasError('required')
    ).toBe(true);

    expect(employeeServiceMock.create)
      .not.toHaveBeenCalled();
  });


  it('EC05 should reject short first names', () => {

    fillForm({
      firstName: ' A '
    });

    component.onSubmit();

    expect(
      component.employeeForm.controls.firstName
        .hasError('minlength')
    ).toBe(true);

    expect(employeeServiceMock.create)
      .not.toHaveBeenCalled();
  });


  it('EC06 should reject long first names', () => {

    fillForm({
      firstName: 'A'.repeat(256)
    });

    component.onSubmit();

    expect(
      component.employeeForm.controls.firstName
        .hasError('maxlength')
    ).toBe(true);

    expect(employeeServiceMock.create)
      .not.toHaveBeenCalled();
  });


  it('EC07 should reject short last names', () => {

    fillForm({
      lastName: 'D'
    });

    component.onSubmit();

    expect(
      component.employeeForm.controls.lastName
        .hasError('minlength')
    ).toBe(true);

    expect(employeeServiceMock.create)
      .not.toHaveBeenCalled();
  });


  it('EC08 should reject international phone numbers', () => {

    fillForm({
      phone: '+221771234504'
    });

    component.onSubmit();

    expect(
      component.employeeForm.controls.phone
        .hasError('pattern')
    ).toBe(true);

    expect(employeeServiceMock.create)
      .not.toHaveBeenCalled();
  });


  it('EC09 should reject short phone numbers', () => {

    fillForm({
      phone: '77123'
    });

    component.onSubmit();

    expect(component.employeeForm.invalid)
      .toBe(true);

    expect(employeeServiceMock.create)
      .not.toHaveBeenCalled();
  });


  it('EC10 should reject invalid email addresses', () => {

    fillForm({
      email: 'invalid-email'
    });

    component.onSubmit();

    expect(
      component.employeeForm.controls.email
        .hasError('email')
    ).toBe(true);

    expect(employeeServiceMock.create)
      .not.toHaveBeenCalled();
  });


  it('EC11 should reject long job titles', () => {

    fillForm({
      jobTitle: 'A'.repeat(256)
    });

    component.onSubmit();

    expect(
      component.employeeForm.controls.jobTitle
        .hasError('maxlength')
    ).toBe(true);

    expect(employeeServiceMock.create)
      .not.toHaveBeenCalled();
  });


  it('EC12 should accept empty optional fields', () => {

    fillForm({

      email: '',

      jobTitle: ''
    });

    expect(component.employeeForm.valid)
      .toBe(true);
  });


  it('EC13 should submit the correct request body', () => {

    fillForm();

    component.onSubmit();

    expect(employeeServiceMock.create)
      .toHaveBeenCalledExactlyOnceWith(validForm);
  });


  it('EC14 should trim form values before submission', () => {

    fillForm({

      firstName: ' Adama ',

      lastName: ' Diop ',

      phone: ' 771234504 ',

      email: ' adama@example.com ',

      jobTitle: ' Mitarbeiter '
    });

    component.onSubmit();

    expect(employeeServiceMock.create)
      .toHaveBeenCalledExactlyOnceWith(validForm);
  });


  it('EC15 should convert empty optional values to null', () => {

    fillForm({
      email: '',
      jobTitle: '   '
    });

    component.onSubmit();

    expect(employeeServiceMock.create)
      .toHaveBeenCalledExactlyOnceWith({
        ...validForm,
        email: null,
        jobTitle: null
      });
  });


  it('EC16 should reject creation by MANAGER', () => {

    role.set('MANAGER');

    fillForm();

    component.onSubmit();

    render();

    expect(employeeServiceMock.create)
      .not.toHaveBeenCalled();

    expect(element().querySelector('form'))
      .toBeNull();
  });


  it('EC17 should reject creation by EMPLOYEE', () => {

    role.set('EMPLOYEE');

    fillForm();

    component.onSubmit();

    expect(employeeServiceMock.create)
      .not.toHaveBeenCalled();
  });


  it('EC18 should reject unauthenticated creation', () => {

    authenticated.set(false);

    role.set(null);

    fillForm();

    component.onSubmit();

    expect(employeeServiceMock.create)
      .not.toHaveBeenCalled();
  });


  it('EC19 should disable the form while submitting', () => {

    const response$ =
      new Subject<EmployeeResponse>();

    employeeServiceMock.create
      .mockReturnValue(response$);

    fillForm();

    component.onSubmit();

    render();

    expect(component.submitting())
      .toBe(true);

    expect(component.employeeForm.disabled)
      .toBe(true);

    const button = element().querySelector(
      '.submit-button'
    ) as HTMLButtonElement;

    expect(button.disabled).toBe(true);

    expect(button.textContent)
      .toContain('Mitarbeiter wird gespeichert');

    response$.next(createdEmployee);

    response$.complete();

    render();

    expect(component.submitting())
      .toBe(false);
  });


  it('EC20 should prevent concurrent submissions', () => {

    const response$ =
      new Subject<EmployeeResponse>();

    employeeServiceMock.create
      .mockReturnValue(response$);

    fillForm();

    component.onSubmit();

    component.onSubmit();

    component.onSubmit();

    expect(employeeServiceMock.create)
      .toHaveBeenCalledTimes(1);

    response$.next(createdEmployee);

    response$.complete();
  });


  it('EC21 should display the created employee', () => {

    fillForm();

    component.onSubmit();

    render();

    expect(component.createdEmployee())
      .toEqual(createdEmployee);

    expect(
      element().querySelector('.success-panel')
        ?.textContent
    ).toContain('Mitarbeiter-ID: 42');

    expect(element().querySelector('form'))
      .toBeNull();
  });


  it('EC22 should prevent another submission after success', () => {

    fillForm();

    component.onSubmit();

    fillForm();

    component.onSubmit();

    expect(employeeServiceMock.create)
      .toHaveBeenCalledTimes(1);
  });


  it('EC23 should handle HTTP 400', () => {

    mockHttpError(400);

    fillForm();

    component.onSubmit();

    expect(component.errorMessage())
      .toContain('Ungültige Eingaben');

    expect(component.submitting())
      .toBe(false);
  });


  it('EC24 should handle HTTP 403', () => {

    mockHttpError(403);

    fillForm();

    component.onSubmit();

    expect(component.errorMessage())
      .toContain('Keine Berechtigung');
  });


  it('EC25 should handle HTTP 409', () => {

    mockHttpError(409);

    fillForm();

    component.onSubmit();

    render();

    expect(component.errorMessage())
      .toContain('bereits vergeben');

    expect(
      element().querySelector('.error-panel')
    ).not.toBeNull();
  });


  it('EC26 should handle HTTP 500', () => {

    mockHttpError(500);

    fillForm();

    component.onSubmit();

    expect(component.errorMessage())
      .toContain('nicht sicher angelegt');

    expect(component.createdEmployee())
      .toBeNull();
  });


  it('EC27 should handle network errors', () => {

    mockHttpError(0);

    fillForm();

    component.onSubmit();

    expect(component.errorMessage())
      .toContain('Keine Verbindung zum Server');

    expect(component.errorMessage())
      .toContain('bereits angelegt wurde');
  });


  it('EC28 should preserve input after a failed request', () => {

    mockHttpError(409);

    fillForm();

    component.onSubmit();

    expect(component.employeeForm.enabled)
      .toBe(true);

    expect(component.employeeForm.getRawValue())
      .toEqual(validForm);
  });


  it('EC29 should allow another submission after failure', () => {

    employeeServiceMock.create

      .mockReturnValueOnce(

        throwError(() =>

          new HttpErrorResponse({
            status: 409
          })
        )
      )

      .mockReturnValueOnce(
        of(createdEmployee)
      );

    fillForm();

    component.onSubmit();

    expect(component.errorMessage())
      .not.toBeNull();

    component.employeeForm.controls.phone
      .setValue('771234505');

    component.onSubmit();

    expect(employeeServiceMock.create)
      .toHaveBeenCalledTimes(2);

    expect(component.errorMessage())
      .toBeNull();

    expect(component.createdEmployee())
      .toEqual(createdEmployee);
  });


  it('EC30 should unsubscribe on component destruction', () => {

    const teardown = vi.fn();

    employeeServiceMock.create.mockReturnValue(

      new Observable<EmployeeResponse>(() => {
        return teardown;
      })
    );

    fillForm();

    component.onSubmit();

    expect(teardown)
      .not.toHaveBeenCalled();

    fixture.destroy();

    expect(teardown)
      .toHaveBeenCalledTimes(1);
  });


  it('EC31 should discard success from an old session', () => {

    const response$ =
      new Subject<EmployeeResponse>();

    employeeServiceMock.create
      .mockReturnValue(response$);

    fillForm();

    component.onSubmit();

    sessionVersion++;

    response$.next(createdEmployee);

    response$.complete();

    expect(component.createdEmployee())
      .toBeNull();

    expect(component.submitting())
      .toBe(false);

    expect(
      component.employeeForm.controls.firstName.value
    ).toBe('');
  });


  it('EC32 should discard errors from an old session', () => {

    const response$ =
      new Subject<EmployeeResponse>();

    employeeServiceMock.create
      .mockReturnValue(response$);

    fillForm();

    component.onSubmit();

    sessionVersion++;

    response$.error(

      new HttpErrorResponse({
        status: 409
      })
    );

    expect(component.errorMessage())
      .toBeNull();

    expect(component.submitting())
      .toBe(false);

    expect(
      component.employeeForm.controls.phone.value
    ).toBe('');
  });


  it('EC33 should navigate back on cancel', () => {

    const button = element().querySelector(
      '.cancel-button'
    ) as HTMLButtonElement;

    button.click();

    expect(router.navigate)
      .toHaveBeenCalledExactlyOnceWith([
        '/employees'
      ]);
  });


  it('EC34 should prevent cancel while submitting', () => {

    const response$ =
      new Subject<EmployeeResponse>();

    employeeServiceMock.create
      .mockReturnValue(response$);

    fillForm();

    component.onSubmit();

    render();

    const button = element().querySelector(
      '.cancel-button'
    ) as HTMLButtonElement;

    expect(button.disabled)
      .toBe(true);

    component.backToList();

    expect(router.navigate)
      .not.toHaveBeenCalled();

    response$.next(createdEmployee);

    response$.complete();
  });


  it('EC35 should navigate back after success', () => {

    fillForm();

    component.onSubmit();

    render();

    const button = element().querySelector(
      '.back-button'
    ) as HTMLButtonElement;

    button.click();

    expect(router.navigate)
      .toHaveBeenCalledExactlyOnceWith([
        '/employees'
      ]);
  });


  it('EC36 should submit through the HTML form', () => {

    for (
      const [name, value]
      of Object.entries(validForm)
    ) {

      const input = element().querySelector(
        `#${name}`
      ) as HTMLInputElement;

      input.value = value;

      input.dispatchEvent(

        new Event('input', {
          bubbles: true
        })
      );
    }

    render();

    expect(component.employeeForm.valid)
      .toBe(true);

    const form = element().querySelector(
      'form'
    ) as HTMLFormElement;

    form.dispatchEvent(

      new Event('submit', {

        bubbles: true,

        cancelable: true
      })
    );

    render();

    expect(employeeServiceMock.create)
      .toHaveBeenCalledExactlyOnceWith(validForm);

    expect(
      element().querySelector('.success-panel')
    ).not.toBeNull();
  });
});
