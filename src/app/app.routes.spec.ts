import { AccountService } from './features/accounts/services/account.service';
import { createAccountPage } from './features/accounts/testing/account.fixtures';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { EmployeeEdit } from './features/employees/pages/employee-edit/employee-edit';

import {
  computed,
  signal
} from '@angular/core';

import {
  Router,
  provideRouter
} from '@angular/router';

import {
  RouterTestingHarness
} from '@angular/router/testing';

import {
  describe,
  it,
  expect,
  beforeEach,
  vi
} from 'vitest';

import { routes } from './app.routes';

import { AuthService } from './core/auth/auth.service';

import { Login } from './features/auth/login/login';

import {
  ApplicationLayout
} from './layout/application-layout/application-layout';

import {
  CurrentUser,
  UserRole
} from './core/auth/auth.models';

import {
  TEST_CURRENT_USER
} from './core/auth/testing/auth.fixtures';

import { of } from 'rxjs';

import {
  EmployeeService
} from './features/employees/services/employee.service';

import {
  EmployeeResponse,
  EmployeeDetailResponse
} from './features/employees/models/employee.models';

import {
  createTestPage,
  TEST_EMPLOYEE_DETAILS
} from './features/employees/testing/employee.fixtures';



describe('Application Routing', () => {

  let harness: RouterTestingHarness;

  let router: Router;

  const authenticated = signal(false);

  const selectedRole = signal<UserRole>('ADMIN');

  const currentUser = computed<CurrentUser | null>(
    () => authenticated()
      ? {
          ...TEST_CURRENT_USER,
          role: selectedRole()
        }
      : null
  );

  const authServiceMock = {

    isAuthenticated:
      authenticated.asReadonly(),

    currentUser,

    role: computed(() =>
      currentUser()?.role ?? null
    ),

    login: vi.fn(),

    logout: vi.fn(() => {
      authenticated.set(false);
    }),

    getSessionVersion: vi.fn(() => 1)
  };

  const employeeServiceMock = {
    archive: vi.fn((_id: number) => of('OK')),
    findDetailsById: vi.fn((id: number) => of({ ...TEST_EMPLOYEE_DETAILS, id })),

    findAll: vi.fn(() =>

      of(createTestPage<EmployeeResponse>([]))
    ),

    findAllDetails: vi.fn(() =>

      of(createTestPage<EmployeeDetailResponse>([]))
    )
  };


  beforeEach(async () => {

    authenticated.set(false);

    vi.clearAllMocks();

    authenticated.set(false);

    selectedRole.set('ADMIN');

    vi.clearAllMocks();

    TestBed.configureTestingModule({

      providers: [

        provideRouter(routes),
        { provide: AccountService, useValue: { findAll: vi.fn(() => of(createAccountPage([]))) } },

        {
          provide: AuthService,
          useValue: authServiceMock
        },
        
        {
          provide: EmployeeService,
          useValue: employeeServiceMock
        }

      ]

    });

    router = TestBed.inject(Router);

    harness = await RouterTestingHarness.create();

  });



  it('RT27 should allow ADMIN to open a dynamic employee edit route', async () => {
    authenticated.set(true);

    await harness.navigateByUrl('/employees/42/edit', ApplicationLayout);

    expect(router.url).toBe('/employees/42/edit');
    expect(harness.routeNativeElement?.querySelector('app-employee-edit .employee-id')
      ?.textContent).toContain('42');
  });

  it.each<UserRole>(['MANAGER', 'EMPLOYEE', 'CUSTOMER', 'ACCOUNTING'])(
    'RT28 should deny employee editing to %s', async role => {
      authenticated.set(true);
      selectedRole.set(role);

      await harness.navigateByUrl('/employees/42/edit', ApplicationLayout);

      expect(router.url).toBe('/dashboard');
      expect(harness.routeNativeElement?.querySelector('app-employee-edit')).toBeNull();
    }
  );

  it('RT29 should redirect anonymous users from employee editing to login', async () => {
    await harness.navigateByUrl('/employees/42/edit', Login);

    expect(router.url).toBe('/login');
    expect(harness.routeNativeElement?.querySelector('app-employee-edit')).toBeNull();
  });

  it('RT30 should update the ID while reusing the employee edit component', async () => {
    authenticated.set(true);
    await harness.navigateByUrl('/employees/42/edit', ApplicationLayout);
    const first = harness.routeDebugElement!.query(By.directive(EmployeeEdit))
      .componentInstance as EmployeeEdit;

    await harness.navigateByUrl('/employees/43/edit', ApplicationLayout);
    const second = harness.routeDebugElement!.query(By.directive(EmployeeEdit))
      .componentInstance as EmployeeEdit;

    expect(second).toBe(first);
    expect(second.employeeId()).toBe(43);
    expect(harness.routeNativeElement?.querySelector('.employee-id')?.textContent)
      .toContain('43');

    await harness.navigateByUrl('/employees/invalid/edit', ApplicationLayout);

    expect(second.employeeId()).toBeNull();
    expect(harness.routeNativeElement?.querySelector('.employee-id')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('app-employee-edit [role="alert"]')
      ?.textContent).toContain('Ungültige Mitarbeiter-ID.');
  });

  it('RT31 should navigate through the edit link without losing the session', async () => {
    authenticated.set(true);
    employeeServiceMock.findAllDetails.mockReturnValueOnce(
      of(createTestPage([TEST_EMPLOYEE_DETAILS]))
    );
    await harness.navigateByUrl('/employees', ApplicationLayout);

    const link = harness.routeNativeElement!
      .querySelector<HTMLAnchorElement>('.edit-link');
    expect(link).not.toBeNull();
    link!.click();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(router.url).toBe('/employees/42/edit');
    expect(authenticated()).toBe(true);
    expect(harness.routeNativeElement?.querySelector('.employee-id')?.textContent)
      .toContain('42');
  });

  it('RT32 should return from archive success to a freshly loaded employee list', async () => {
    authenticated.set(true);
    await harness.navigateByUrl('/employees/43/edit', ApplicationLayout);
    const root = harness.routeNativeElement!;
    root.querySelector<HTMLButtonElement>('.request-archive')!.click();
    harness.detectChanges();
    root.querySelector<HTMLButtonElement>('.confirm-archive')!.click();
    harness.detectChanges();
    expect(employeeServiceMock.archive).toHaveBeenCalledWith(43);
    expect(router.url).toBe('/employees/43/edit');
    expect(root.querySelector('.archive-success')).not.toBeNull();
    const previousLoads = employeeServiceMock.findAllDetails.mock.calls.length;
    root.querySelector<HTMLAnchorElement>('.archive-success a')!.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(router.url).toBe('/employees');
    expect(employeeServiceMock.findAllDetails).toHaveBeenCalledTimes(previousLoads + 1);
    expect(harness.routeNativeElement?.querySelector('app-employee-list')).not.toBeNull();
    expect(harness.routeNativeElement?.querySelector('tbody tr')).toBeNull();
  });

  // Hier kommen unsere Integrationstests.
  it('should allow unauthenticated users to access login', async () => {

    authenticated.set(false);

    await harness.navigateByUrl('/login', Login);

    expect(router.url).toBe('/login');

    expect(
      harness.routeNativeElement
        ?.querySelector('app-application-layout')
    ).toBeNull();

  });

  it('should redirect unauthenticated users from dashboard to login', async () => {

    authenticated.set(false);

    await harness.navigateByUrl('/dashboard', Login);

    expect(router.url).toBe('/login');

  });

  it('should redirect unauthenticated users from employees to login', async () => {

    authenticated.set(false);

    await harness.navigateByUrl('/employees', Login);

    expect(router.url).toBe('/login');

  });

  it('should redirect unauthenticated users from accounts to login', async () => {

    authenticated.set(false);

    await harness.navigateByUrl('/accounts', Login);

    expect(router.url).toBe('/login');

  });

  it('should redirect authenticated users from login to dashboard', async () => {

    authenticated.set(true);

    await harness.navigateByUrl('/login', ApplicationLayout);

    expect(router.url).toBe('/dashboard');

  });

  it('should render dashboard inside the application layout', async () => {

    authenticated.set(true);

    await harness.navigateByUrl(
      '/dashboard',
      ApplicationLayout
    );

    expect(router.url).toBe('/dashboard');

    const element = harness.routeNativeElement;

    expect(
      element?.querySelector('header')
    ).not.toBeNull();

    expect(
      element?.querySelector('aside')
    ).not.toBeNull();

    expect(
      element?.querySelector('app-dashboard')
    ).not.toBeNull();

    expect(
      element?.querySelector('h1')?.textContent?.trim()
    ).toBe('Dashboard');

  });

  it('should render the lazy loaded employees page', async () => {

    authenticated.set(true);

    await harness.navigateByUrl(
      '/employees',
      ApplicationLayout
    );

    expect(router.url).toBe('/employees');

    expect(
      harness.routeNativeElement
        ?.querySelector('app-employee-list')
    ).not.toBeNull();

    expect(
      harness.routeNativeElement
        ?.querySelector('h1')
        ?.textContent?.trim()
    ).toBe('Mitarbeiterverwaltung');

  });

  it('should render the lazy loaded accounts page', async () => {

    authenticated.set(true);

    await harness.navigateByUrl(
      '/accounts',
      ApplicationLayout
    );

    expect(router.url).toBe('/accounts');

    expect(
      harness.routeNativeElement
        ?.querySelector('app-account-list')
    ).not.toBeNull();

    expect(
      harness.routeNativeElement
        ?.querySelector('h1')
        ?.textContent?.trim()
    ).toBe('Kontenverwaltung');

  });

  it('should redirect unauthenticated users from root to login', async () => {

    authenticated.set(false);

    await harness.navigateByUrl('/', Login);

    expect(router.url).toBe('/login');

  });

  it('should redirect authenticated users from root to dashboard', async () => {

    authenticated.set(true);

    await harness.navigateByUrl(
      '/',
      ApplicationLayout
    );

    expect(router.url).toBe('/dashboard');

  });

  it('should redirect unauthenticated users from unknown routes to login', async () => {

    authenticated.set(false);

    await harness.navigateByUrl(
      '/unknown-page',
      Login
    );

    expect(router.url).toBe('/login');

  });

  it('should redirect authenticated users from unknown routes to dashboard', async () => {

    authenticated.set(true);

    await harness.navigateByUrl(
      '/unknown-page',
      ApplicationLayout
    );

    expect(router.url).toBe('/dashboard');

  });

  it('should reuse the application layout when navigating between feature pages', async () => {

    authenticated.set(true);

    const dashboardLayout = await harness.navigateByUrl(
      '/dashboard',
      ApplicationLayout
    );

    const employeesLayout = await harness.navigateByUrl(
      '/employees',
      ApplicationLayout
    );

    const accountsLayout = await harness.navigateByUrl(
      '/accounts',
      ApplicationLayout
    );

    expect(employeesLayout).toBe(dashboardLayout);

    expect(accountsLayout).toBe(dashboardLayout);

    expect(router.url).toBe('/accounts');

  });

  it('should mark the employees navigation link as active', async () => {

    authenticated.set(true);

    await harness.navigateByUrl(
      '/employees',
      ApplicationLayout
    );

    const element = harness.routeNativeElement;

    const employeesLink = element?.querySelector(
      'nav a[href="/employees"]'
    );

    const accountsLink = element?.querySelector(
      'nav a[href="/accounts"]'
    );

    expect(
      employeesLink?.classList.contains('active')
    ).toBe(true);

    expect(
      accountsLink?.classList.contains('active')
    ).toBe(false);

    expect(
      employeesLink?.getAttribute('aria-current')
    ).toBe('page');

  });

  it('should update the active navigation link after navigation', async () => {

    authenticated.set(true);

    await harness.navigateByUrl(
      '/employees',
      ApplicationLayout
    );

    await harness.navigateByUrl(
      '/accounts',
      ApplicationLayout
    );

    const element = harness.routeNativeElement;

    const employeesLink = element?.querySelector(
      'nav a[href="/employees"]'
    );

    const accountsLink = element?.querySelector(
      'nav a[href="/accounts"]'
    );

    expect(
      employeesLink?.classList.contains('active')
    ).toBe(false);

    expect(
      accountsLink?.classList.contains('active')
    ).toBe(true);

    expect(
      accountsLink?.getAttribute('aria-current')
    ).toBe('page');

  });

  it('should prevent navigation to another protected page after authentication is lost', async () => {

    authenticated.set(true);

    await harness.navigateByUrl(
      '/dashboard',
      ApplicationLayout
    );

    authenticated.set(false);

    await harness.navigateByUrl(
      '/employees',
      Login
    );

    expect(router.url).toBe('/login');

  });

  // RT17
it('should allow MANAGER to access employees', async () => {

  authenticated.set(true);
  selectedRole.set('MANAGER');

  await harness.navigateByUrl(
    '/employees',
    ApplicationLayout
  );

  expect(router.url).toBe('/employees');

  expect(
    harness.routeNativeElement?.querySelector(
      'app-employee-list'
    )
  ).not.toBeNull();
});

// RT18
it('should allow EMPLOYEE to access employees', async () => {

  authenticated.set(true);
  selectedRole.set('EMPLOYEE');

  await harness.navigateByUrl(
    '/employees',
    ApplicationLayout
  );

  expect(router.url).toBe('/employees');
});

// RT19
it('should redirect MANAGER from accounts to dashboard', async () => {

  authenticated.set(true);
  selectedRole.set('MANAGER');

  await harness.navigateByUrl(
    '/accounts',
    ApplicationLayout
  );

  expect(router.url).toBe('/dashboard');

  expect(
    harness.routeNativeElement?.querySelector(
      'app-account-list'
    )
  ).toBeNull();
});

// RT20
it('should redirect EMPLOYEE from accounts to dashboard', async () => {

  authenticated.set(true);
  selectedRole.set('EMPLOYEE');

  await harness.navigateByUrl(
    '/accounts',
    ApplicationLayout
  );

  expect(router.url).toBe('/dashboard');
});

// RT21
it('should redirect CUSTOMER from employees to dashboard', async () => {

  authenticated.set(true);
  selectedRole.set('CUSTOMER');

  await harness.navigateByUrl(
    '/employees',
    ApplicationLayout
  );

  expect(router.url).toBe('/dashboard');
});

// RT22
it('should redirect ACCOUNTING from employees to dashboard', async () => {

  authenticated.set(true);
  selectedRole.set('ACCOUNTING');

  await harness.navigateByUrl(
    '/employees',
    ApplicationLayout
  );

  expect(router.url).toBe('/dashboard');
});


it('RT23 should allow ADMIN to create employees', async () => {

  authenticated.set(true);

  selectedRole.set('ADMIN');

  await harness.navigateByUrl(
    '/employees/create',
    ApplicationLayout
  );

  expect(TestBed.inject(Router).url)
    .toBe('/employees/create');

  expect(
    harness.routeNativeElement?.querySelector(
      'app-employee-create'
    )
  ).not.toBeNull();
});


it('RT24 should deny employee creation to MANAGER', async () => {

  authenticated.set(true);

  selectedRole.set('MANAGER');

  await harness.navigateByUrl(
    '/employees/create',
    ApplicationLayout
  );

  expect(TestBed.inject(Router).url)
    .toBe('/dashboard');

  expect(
    harness.routeNativeElement?.querySelector(
      'app-employee-create'
    )
  ).toBeNull();
});


it('RT25 should deny employee creation to EMPLOYEE', async () => {

  authenticated.set(true);

  selectedRole.set('EMPLOYEE');

  await harness.navigateByUrl(
    '/employees/create',
    ApplicationLayout
  );

  expect(TestBed.inject(Router).url)
    .toBe('/dashboard');

  expect(
    harness.routeNativeElement?.querySelector(
      'app-employee-create'
    )
  ).toBeNull();
});


it('RT26 should redirect anonymous users to login', async () => {

  authenticated.set(false);

  await harness.navigateByUrl(
    '/employees/create'
  );

  expect(TestBed.inject(Router).url)
    .toBe('/login');

  expect(
    harness.routeNativeElement?.querySelector(
      'app-employee-create'
    )
  ).toBeNull();
});


});
