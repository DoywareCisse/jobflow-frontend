import { TestBed } from '@angular/core/testing';

import { signal } from '@angular/core';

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

describe('Application Routing', () => {

  let harness: RouterTestingHarness;

  let router: Router;

  const authenticated = signal(false);

  const authServiceMock = {

    isAuthenticated: authenticated.asReadonly(),

    login: vi.fn(),

    logout: vi.fn(() => {
      authenticated.set(false);
    })

  };

  beforeEach(async () => {

    authenticated.set(false);

    vi.clearAllMocks();

    TestBed.configureTestingModule({

      providers: [

        provideRouter(routes),

        {
          provide: AuthService,
          useValue: authServiceMock
        }

      ]

    });

    router = TestBed.inject(Router);

    harness = await RouterTestingHarness.create();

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

  

});