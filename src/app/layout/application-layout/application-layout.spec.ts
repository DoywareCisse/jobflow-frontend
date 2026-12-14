import {
  computed,
  signal
} from '@angular/core';

import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import { provideRouter } from '@angular/router';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  ApplicationLayout
} from './application-layout';

import {
  AuthService
} from '../../core/auth/auth.service';

import {
  CurrentUser,
  UserRole
} from '../../core/auth/auth.models';

import {
  TEST_CURRENT_USER
} from '../../core/auth/testing/auth.fixtures';

describe('ApplicationLayout', () => {

  let component: ApplicationLayout;

  let fixture: ComponentFixture<ApplicationLayout>;

  const user = signal<CurrentUser | null>(null);

  const authServiceMock = {

    currentUser: user.asReadonly(),

    role: computed(() =>
      user()?.role ?? null
    ),

    isAuthenticated: computed(() =>
      user() !== null
    ),

    logout: vi.fn()
  };

  beforeEach(async () => {

    user.set({ ...TEST_CURRENT_USER });

    vi.clearAllMocks();

    await TestBed.configureTestingModule({

      imports: [ApplicationLayout],

      providers: [

        provideRouter([]),

        {
          provide: AuthService,
          useValue: authServiceMock
        }
      ]

    }).compileComponents();

    fixture = TestBed.createComponent(
      ApplicationLayout
    );

    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  function setRole(role: UserRole): void {

    user.set({
      ...TEST_CURRENT_USER,
      role
    });

    fixture.detectChanges();
  }

  function findLink(path: string) {

    return fixture.nativeElement.querySelector(
      `nav a[href="${path}"]`
    );
  }

  it('should create', () => {

    expect(component).toBeTruthy();
  });

  it('should render router outlet', () => {

    expect(
      fixture.nativeElement.querySelector(
        'router-outlet'
      )
    ).not.toBeNull();
  });

  it('should logout when clicking logout button', () => {

    const button =
      fixture.nativeElement.querySelector(
        'header button'
      );

    button.click();

    expect(authServiceMock.logout)
      .toHaveBeenCalledTimes(1);
  });

  it('should render dashboard link', () => {

    expect(findLink('/dashboard'))
      .not.toBeNull();
  });

  it('should render employee link for ADMIN', () => {

    expect(findLink('/employees'))
      .not.toBeNull();
  });

  it('should render account link for ADMIN', () => {

    expect(findLink('/accounts'))
      .not.toBeNull();
  });

  it('should render seven navigation links for ADMIN', () => {

    const links =
      fixture.nativeElement.querySelectorAll(
        'nav a'
      );

    expect(links.length).toBe(7);
  });

  // Neuer Test 1
  it('should render current user full name', () => {

    const userInfo =
      fixture.nativeElement.querySelector(
        '.user-info strong'
      );

    expect(userInfo.textContent.trim())
      .toBe('Moussa Diop');
  });

  // Neuer Test 2
  it('should render current user role', () => {

    const roleElement =
      fixture.nativeElement.querySelector(
        '.user-role'
      );

    expect(roleElement.textContent.trim())
      .toBe('ADMIN');
  });

  // Neuer Test 3
  it('should hide account link for MANAGER', () => {

    setRole('MANAGER');

    expect(findLink('/employees'))
      .not.toBeNull();

    expect(findLink('/accounts'))
      .toBeNull();
  });

  // Neuer Test 4
  it('should hide account link for EMPLOYEE', () => {

    setRole('EMPLOYEE');

    expect(findLink('/employees'))
      .not.toBeNull();

    expect(findLink('/accounts'))
      .toBeNull();
  });

  // Neuer Test 5
  it('should hide restricted links when session ends', () => {

    user.set(null);

    fixture.detectChanges();

    expect(findLink('/employees'))
      .toBeNull();

    expect(findLink('/accounts'))
      .toBeNull();

    expect(
      fixture.nativeElement.querySelector(
        '.user-info'
      )
    ).toBeNull();
  });

  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE'])('should show customer navigation for %s', role => {
    setRole(role); expect(findLink('/customers')).not.toBeNull();
  });
  it.each<UserRole>(['ACCOUNTING', 'CUSTOMER'])('should hide customer navigation for %s', role => {
    setRole(role); expect(findLink('/customers')).toBeNull();
  });
  it('should hide customer navigation after logout', () => {
    user.set(null); fixture.detectChanges(); expect(findLink('/customers')).toBeNull();
  });
  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE', 'ACCOUNTING'])('should show catalogue navigation for %s', role => {
    setRole(role); expect(findLink('/jobs')?.textContent?.trim()).toBe('Leistungen');
  });
  it('should hide catalogue navigation for CUSTOMER', () => {
    setRole('CUSTOMER'); expect(findLink('/jobs')).toBeNull();
  });
  it('should hide catalogue navigation immediately after logout', () => {
    user.set(null); fixture.detectChanges(); expect(findLink('/jobs')).toBeNull();
  });
  it.each<UserRole>(['ADMIN', 'MANAGER'])('should show intake navigation for %s', role => {
    setRole(role); expect(findLink('/assignments/create')?.textContent?.trim()).toBe('Auftragsannahme');
  });
  it.each<UserRole>(['EMPLOYEE', 'ACCOUNTING', 'CUSTOMER'])('should hide intake navigation for %s', role => {
    setRole(role); expect(findLink('/assignments/create')).toBeNull();
  });
  it('should hide intake navigation after logout', () => {user.set(null);fixture.detectChanges();expect(findLink('/assignments/create')).toBeNull();});
});