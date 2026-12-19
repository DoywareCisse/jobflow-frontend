import {
  computed,
  signal
} from '@angular/core';

import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import { SessionLifecycleService } from '../../core/auth/session-lifecycle.service';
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
        {provide:SessionLifecycleService,useValue:{signOut:()=>authServiceMock.logout(),lock:vi.fn(),warning:()=>false,remaining:()=>null}},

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
        'header .logout-button'
      );

    button.click();

    expect(authServiceMock.logout)
      .toHaveBeenCalledTimes(1);
  });

  it('toggles the disclosed menu and returns focus to its control on Escape', () => {
    const root=fixture.nativeElement as HTMLElement;
    const menu=root.querySelector<HTMLButtonElement>('.menu-toggle')!;
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    menu.click();fixture.detectChanges();
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelector('.sidebar.menu-open')).not.toBeNull();
    root.querySelector('.application-layout')!.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));fixture.detectChanges();
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('.sidebar.menu-open')).toBeNull();
    expect(document.activeElement).toBe(menu);
  });
  it('keeps the labelled lock icon separate from logout', () => {
    const root=fixture.nativeElement as HTMLElement;
    root.querySelector<HTMLButtonElement>('.lock-session')!.click();
    expect(TestBed.inject(SessionLifecycleService).lock).toHaveBeenCalledTimes(1);
    expect(authServiceMock.logout).not.toHaveBeenCalled();
    expect(root.querySelector('.logout-button')?.getAttribute('aria-label')).toBe('Abmelden');
  });
  it.each<UserRole>(['ADMIN','MANAGER','EMPLOYEE'])('renders a role symbol with a readable label for %s', role => {
    setRole(role);
    const root=fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.role-icon svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelector('.user-role')?.textContent?.trim()).toBe(role==='ADMIN'?'Administrator':role==='MANAGER'?'Manager':'Mitarbeiter');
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

  it('should render ten navigation links including finance for ADMIN', () => {

    const links =
      fixture.nativeElement.querySelectorAll(
        'nav a'
      );

    expect(links.length).toBe(10);
    expect(findLink('/finance')).not.toBeNull();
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
      .toBe('Administrator');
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