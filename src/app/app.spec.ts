import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { Router, provideRouter } from '@angular/router';

import {
  describe,
  it,
  expect,
  beforeEach,
  vi
} from 'vitest';

import { App } from './app';
import { AuthService } from './core/auth/auth.service';

describe('App', () => {

  let fixture: ComponentFixture<App>;

  const authenticated = signal(false);

  const authServiceMock = {
    isAuthenticated: authenticated.asReadonly(), currentUser: signal(null), getSessionVersion:()=>1
  };

  const routerMock = {
    url: '/dashboard',
    navigate: vi.fn()
  };

  beforeEach(async () => {

    authenticated.set(false);

    routerMock.url = '/dashboard';

    vi.resetAllMocks();

    routerMock.navigate.mockResolvedValue(true);

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authServiceMock
        }
      ]
    }).compileComponents();

    const router = TestBed.inject(Router);

    vi.spyOn(router, 'url', 'get')
      .mockImplementation(() => routerMock.url);

    vi.spyOn(router, 'navigate')
      .mockImplementation(routerMock.navigate);

  });

  function createApp(): void {

    fixture = TestBed.createComponent(App);

    fixture.detectChanges();

  }

  it('should create the app', () => {

    createApp();

    expect(fixture.componentInstance).toBeTruthy();

  });

  it('should render the root router outlet', () => {

    createApp();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(
      compiled.querySelector('router-outlet')
    ).not.toBeNull();

  });

  it('should not redirect authenticated users', () => {

    authenticated.set(true);

    createApp();

    expect(routerMock.navigate).not.toHaveBeenCalled();

  });

  it('should redirect when authentication is lost', () => {

    authenticated.set(true);

    createApp();

    authenticated.set(false);

    fixture.detectChanges();

    expect(routerMock.navigate).toHaveBeenCalledWith(
      ['/login'],
      { replaceUrl: true }
    );

  });

  it('should not redirect when already on login', () => {

    routerMock.url = '/login';

    createApp();

    expect(routerMock.navigate).not.toHaveBeenCalled();

  });

  it('should leave initial navigation to route guards before the customer URL is resolved', () => {
    routerMock.url = '/';
    createApp();
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should preserve the separate customer login for unauthenticated visitors', () => {
    routerMock.url = '/customer/login';
    createApp();
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

});