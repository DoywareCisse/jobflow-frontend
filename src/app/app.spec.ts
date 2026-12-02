import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';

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

  const isAuthenticated = signal(false);

  const authServiceMock = {
    isAuthenticated: isAuthenticated.asReadonly(),
    logout: vi.fn()
  };

  beforeEach(async () => {

    isAuthenticated.set(false);

    vi.clearAllMocks();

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

  });

  it('should create the app', () => {

    const fixture = TestBed.createComponent(App);

    expect(fixture.componentInstance).toBeTruthy();

  });

  it('should render router outlet when unauthenticated', () => {

    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('router-outlet'))
      .not.toBeNull();

    expect(compiled.querySelector('header'))
      .toBeNull();

  });

  it('should render application content when authenticated', () => {

    isAuthenticated.set(true);

    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent)
      .toContain('Willkommen bei JobFlow');

  });

  it('should call logout when logout button is clicked', () => {

    isAuthenticated.set(true);

    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    const button = compiled.querySelector(
      'header button'
    ) as HTMLButtonElement;

    expect(button).not.toBeNull();

    button.click();

    expect(authServiceMock.logout)
      .toHaveBeenCalledTimes(1);

  });

});