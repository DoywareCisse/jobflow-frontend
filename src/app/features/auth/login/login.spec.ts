import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import { HttpErrorResponse } from '@angular/common/http';

import { of, throwError, Subject } from 'rxjs';

import {
  describe,
  it,
  expect,
  beforeEach,
  vi
} from 'vitest';

import { Login } from './login';

import { AuthService } from '../../../core/auth/auth.service';

import { CurrentUser, LoginResponse } from '../../../core/auth/auth.models';

import { ApiResponse } from '../../../shared/models/api-response';
import { provideRouter, Router } from '@angular/router';
import { TEST_CURRENT_USER } from '../../../core/auth/testing/auth.fixtures';

describe('Login', () => {

  let fixture: ComponentFixture<Login>;
  let component: Login;
  let navigateSpy: ReturnType<typeof vi.spyOn>;

  const authServiceMock = {
    login: vi.fn<AuthService['login']>()
  };

  beforeEach(async () => {

    vi.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authServiceMock
        }
      ]
    }).compileComponents();

    navigateSpy = vi.spyOn(
      TestBed.inject(Router),
      'navigate'
    ).mockResolvedValue(true);

    fixture = TestBed.createComponent(Login);

    component = fixture.componentInstance;

    fixture.detectChanges();

  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initially have an invalid form', () => {

    expect(component.loginForm.invalid).toBe(true);

  });

  it('should reject an invalid phone number', () => {

    const phone = component.loginForm.controls.loginPhone;

    phone.setValue('123456789');

    expect(phone.invalid).toBe(true);

    expect(phone.hasError('pattern')).toBe(true);

  });

  it('should reject a password shorter than 8 characters', () => {

    const password = component.loginForm.controls.password;

    password.setValue('abc');

    expect(password.invalid).toBe(true);

    expect(password.hasError('minlength')).toBe(true);

  });

  it('should accept valid login credentials', () => {

    component.loginForm.setValue({
      loginPhone: '771234500',
      password: 'TestPassword123!'
    });

    expect(component.loginForm.valid).toBe(true);

  });

  it('should not submit an invalid form', () => {

    // Arrange
    component.loginForm.setValue({
      loginPhone: '',
      password: ''
    });

    // Act
    component.onSubmit();

    // Assert
    expect(authServiceMock.login)
      .not.toHaveBeenCalled();

    expect(component.loginForm.controls.loginPhone.touched)
      .toBe(true);

    expect(component.loginForm.controls.password.touched)
      .toBe(true);

  });

  function fillValidForm(): void {

    component.loginForm.setValue({
      loginPhone: '771234500',
      password: 'TestPassword123!'
    });

  }

  function successfulLoginResponse(): CurrentUser {
    return TEST_CURRENT_USER;
  }

  it('should submit valid credentials to AuthService', () => {

    fillValidForm();

    authServiceMock.login.mockReturnValue(
      of(successfulLoginResponse())
    );

    component.onSubmit();

    expect(authServiceMock.login)
      .toHaveBeenCalledTimes(1);

    expect(authServiceMock.login)
      .toHaveBeenCalledWith({
        loginPhone: '771234500',
        password: 'TestPassword123!'
      });

  });

  it('should show success message and reset password', () => {

    fillValidForm();

    authServiceMock.login.mockReturnValue(
      of(successfulLoginResponse())
    );

    component.onSubmit();

    expect(component.successMessage())
  .toBe(`Willkommen, ${TEST_CURRENT_USER.firstName}!`);

    expect(component.errorMessage()).toBe('');

    expect(component.loginForm.controls.password.value)
      .toBe('');

    expect(component.loading()).toBe(false);

  });

  it('should show an error when login returns 401', () => {

    fillValidForm();

    authServiceMock.login.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 401,
        statusText: 'Unauthorized'
      }))
    );

    component.onSubmit();

    expect(component.errorMessage()).not.toBe('');

    expect(component.successMessage()).toBe('');

    expect(component.loading()).toBe(false);

  });

  it('should show an error when login returns 429', () => {

    fillValidForm();

    authServiceMock.login.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 429,
        statusText: 'Too Many Requests'
      }))
    );

    component.onSubmit();

    expect(component.errorMessage()).not.toBe('');

    expect(component.successMessage()).toBe('');

    expect(component.loading()).toBe(false);

  });

 it('should manage loading state during login', () => {

  const response$ = new Subject<CurrentUser>();

  authServiceMock.login.mockReturnValue(
    response$.asObservable()
  );

  fillValidForm();

  expect(component.loading()).toBe(false);

  component.onSubmit();

  expect(authServiceMock.login)
    .toHaveBeenCalledTimes(1);

  // Request läuft
  expect(component.loading()).toBe(true);

  // Benutzeridentität empfangen
  response$.next(TEST_CURRENT_USER);

  expect(component.loading()).toBe(true);

  // Request abgeschlossen
  response$.complete();

  expect(component.loading()).toBe(false);
});

 it('should prevent multiple simultaneous login requests', () => {

  const loginSubject = new Subject<CurrentUser>();

  authServiceMock.login.mockReturnValue(
    loginSubject.asObservable()
  );

  fillValidForm();

  // Erster Login-Aufruf
  component.onSubmit();

  expect(component.loading()).toBe(true);

  expect(authServiceMock.login)
    .toHaveBeenCalledTimes(1);

  // Zweiter Aufruf während des laufenden Requests
  component.onSubmit();

  expect(authServiceMock.login)
    .toHaveBeenCalledTimes(1);

  expect(component.loading()).toBe(true);

  // Backend liefert die Benutzeridentität
  loginSubject.next(TEST_CURRENT_USER);

  // Observable ist noch nicht abgeschlossen
  expect(component.loading()).toBe(true);

  // Request abschließen
  loginSubject.complete();

  expect(component.loading()).toBe(false);
});

  it('should submit credentials entered in the DOM', () => {

    authServiceMock.login.mockReturnValue(
      of(successfulLoginResponse())
    );

    const compiled = fixture.nativeElement as HTMLElement;

    const phoneInput = compiled.querySelector<HTMLInputElement>(
      'input[formControlName="loginPhone"]'
    )!;

    const passwordInput = compiled.querySelector<HTMLInputElement>(
      'input[formControlName="password"]'
    )!;

    const form = compiled.querySelector<HTMLFormElement>(
      'form'
    )!;

    expect(phoneInput).not.toBeNull();
    expect(passwordInput).not.toBeNull();
    expect(form).not.toBeNull();

    // Telefonnummer eingeben
    phoneInput.value = '771234500';

    phoneInput.dispatchEvent(new Event('input'));

    // Passwort eingeben
    passwordInput.value = 'TestPassword123!';

    passwordInput.dispatchEvent(new Event('input'));

    fixture.detectChanges();

    expect(component.loginForm.valid).toBe(true);

    // Formular absenden
    form.dispatchEvent(new Event('submit', {
      bubbles: true,
      cancelable: true
    }));

    expect(authServiceMock.login)
      .toHaveBeenCalledTimes(1);

    expect(authServiceMock.login)
      .toHaveBeenCalledWith({
        loginPhone: '771234500',
        password: 'TestPassword123!'
      });

  });

  it('should navigate to dashboard after successful login', () => {

    fillValidForm();

    authServiceMock.login.mockReturnValue(
      of(successfulLoginResponse())
    );

    component.onSubmit();

    expect(navigateSpy).toHaveBeenCalledWith(
      ['/dashboard'],
      { replaceUrl: true }
    );

  });

  it('should not navigate after failed login', () => {

  fillValidForm();

    authServiceMock.login.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 401,
        statusText: 'Unauthorized'
      }))
    );

    component.onSubmit();

    expect(navigateSpy).not.toHaveBeenCalled();

  });
});