import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import {
  Router,
  provideRouter
} from '@angular/router';

import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach } from 'vitest';

import { App } from './app';

import { routes } from './app.routes';

import { AuthService } from './core/auth/auth.service';

import { authInterceptor } from './core/auth/auth-interceptor';
import { TEST_CURRENT_USER } from './core/auth/testing/auth.fixtures';

describe('Application Session Integration', () => {

  let fixture: ComponentFixture<App>;

  let authService: AuthService;

  let router: Router;

  let http: HttpClient;

  let httpTesting: HttpTestingController;

  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [App],

      providers: [

        provideRouter(routes),

        provideHttpClient(
          withInterceptors([authInterceptor])
        ),

        provideHttpClientTesting()

      ]

    }).compileComponents();

    authService = TestBed.inject(AuthService);

    router = TestBed.inject(Router);

    http = TestBed.inject(HttpClient);

    httpTesting = TestBed.inject(
      HttpTestingController
    );

  });

  afterEach(() => {

    try {
      httpTesting.verify();
    } finally {
      // Keep subsequent tests isolated even when verification throws.
      TestBed.resetTestingModule();
    }

  });

  async function stabilize(): Promise<void> {

    fixture.detectChanges();

    await fixture.whenStable();

    fixture.detectChanges();

  }

  async function startAuthenticatedApp(): Promise<void> {

  authService.login({
    loginPhone: '771234500',
    password: 'TestPassword123!'
  }).subscribe();

  httpTesting.expectOne('/api/auth/login')
    .flush({
      data: { token: 'test-jwt' }
    });

  httpTesting.expectOne('/api/auth/me')
    .flush({
      data: TEST_CURRENT_USER
    });

  expect(authService.isAuthenticated()).toBe(true);

  fixture = TestBed.createComponent(App);

  fixture.detectChanges();

  await router.navigateByUrl('/dashboard');

  await stabilize();

  expect(router.url).toBe('/dashboard');
  } 

  // Hier kommen unsere Session-Integrationstests.
  it('should navigate to login after clicking the logout button', async () => {

    await startAuthenticatedApp();

    const element = fixture.nativeElement as HTMLElement;

    const logoutButton = element.querySelector(
      'header .logout-button'
    ) as HTMLButtonElement;

    expect(logoutButton).not.toBeNull();

    logoutButton.click();
    httpTesting.expectOne('/api/auth/logout').flush(null);

    await stabilize();

    expect(authService.token()).toBeNull();

    expect(authService.isAuthenticated())
      .toBe(false);

    expect(router.url).toBe('/login');

    expect(
      element.querySelector('app-login')
    ).not.toBeNull();

    expect(
      element.querySelector('app-application-layout')
    ).toBeNull();

  });

  it('should redirect to login when a protected request returns 401', async () => {

    await startAuthenticatedApp();

    let receivedStatus: number | undefined;

    http.get('/api/invoices').subscribe({

      error: (error: HttpErrorResponse) => {

        receivedStatus = error.status;

      }

    });

    const request = httpTesting.expectOne(
      '/api/invoices'
    );

    expect(
      request.request.headers.get('Authorization')
    ).toBe('Bearer test-jwt');

    request.flush(null, {

      status: 401,

      statusText: 'Unauthorized'

    });

    await stabilize();

    expect(receivedStatus).toBe(401);

    expect(authService.token()).toBeNull();

    expect(authService.isAuthenticated())
      .toBe(false);

    expect(router.url).toBe('/login');

    const element = fixture.nativeElement as HTMLElement;

    expect(
      element.querySelector('app-login')
    ).not.toBeNull();

    expect(
      element.querySelector('app-application-layout')
    ).toBeNull();

  });

  it('should preserve the session when a protected request returns 403', async () => {

    await startAuthenticatedApp();

    let receivedStatus: number | undefined;

    http.post('/api/accounts/employees', {})
      .subscribe({

        error: (error: HttpErrorResponse) => {

          receivedStatus = error.status;

        }

      });

    const request = httpTesting.expectOne(
      '/api/accounts/employees'
    );

    expect(
      request.request.headers.get('Authorization')
    ).toBe('Bearer test-jwt');

    request.flush(null, {

      status: 403,

      statusText: 'Forbidden'

    });

    await stabilize();

    expect(receivedStatus).toBe(403);

    expect(authService.token())
      .toBe('test-jwt');

    expect(authService.isAuthenticated())
      .toBe(true);

    expect(router.url).toBe('/dashboard');

    const element = fixture.nativeElement as HTMLElement;

    expect(
      element.querySelector('app-application-layout')
    ).not.toBeNull();

  });

    it('should navigate from login to dashboard after successful authentication', async () => {

    fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    await stabilize();

    await router.navigateByUrl('/login');

    await stabilize();

    const element = fixture.nativeElement as HTMLElement;

    const phoneInput = element.querySelector(
      'input[formControlName="loginPhone"]'
    ) as HTMLInputElement;

    const passwordInput = element.querySelector(
      'input[formControlName="password"]'
    ) as HTMLInputElement;

    const form = element.querySelector(
      'form'
    ) as HTMLFormElement;

    expect(phoneInput).not.toBeNull();

    expect(passwordInput).not.toBeNull();

    expect(form).not.toBeNull();

    phoneInput.value = '771234500';

    phoneInput.dispatchEvent(new Event('input'));

    passwordInput.value = 'TestPassword123!';

    passwordInput.dispatchEvent(new Event('input'));

    fixture.detectChanges();

    form.dispatchEvent(

      new Event('submit', {

        bubbles: true,

        cancelable: true

      })

    );

    const request = httpTesting.expectOne(
      '/api/auth/login'
    );

    expect(request.request.method).toBe('POST');

    expect(request.request.body).toEqual({

      loginPhone: '771234500',

      password: 'TestPassword123!'

    });

    request.flush({

      data: {
        token: 'test-jwt'
      }

    });

    expect(authService.isAuthenticated()).toBe(false);

    const meRequest =
      httpTesting.expectOne('/api/auth/me');

    expect(
      meRequest.request.headers.get('Authorization')
    ).toBe('Bearer test-jwt');

    meRequest.flush({
      data: TEST_CURRENT_USER
    });

    await stabilize();

    //expect(authService.token()).toBe('test-jwt');

    expect(authService.isAuthenticated()).toBe(true);

    expect(router.url).toBe('/dashboard');

    expect(element.querySelector('app-dashboard')).not.toBeNull();

    expect(element.querySelector('app-login') ).toBeNull();

  });

});
