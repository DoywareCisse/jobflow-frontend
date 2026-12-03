import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import { provideRouter } from '@angular/router';

import {
  describe,
  it,
  expect,
  beforeEach,
  vi
} from 'vitest';

import { ApplicationLayout } from './application-layout';

import { AuthService } from '../../core/auth/auth.service';

describe('ApplicationLayout', () => {

  let fixture: ComponentFixture<ApplicationLayout>;

  let component: ApplicationLayout;

  const authServiceMock = {
    logout: vi.fn()
  };

  beforeEach(async () => {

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

    fixture = TestBed.createComponent(ApplicationLayout);

    component = fixture.componentInstance;

    fixture.detectChanges();

  });

  it('should create the layout', () => {

    expect(component).toBeTruthy();

  });

  it('should render the child router outlet', () => {

    const compiled = fixture.nativeElement as HTMLElement;

    expect(
      compiled.querySelector('router-outlet')
    ).not.toBeNull();

  });

  it('should logout when logout button is clicked', () => {

    const compiled = fixture.nativeElement as HTMLElement;

    const button = compiled.querySelector('button')!;

    button.click();

    expect(authServiceMock.logout)
      .toHaveBeenCalledTimes(1);

  });

  it('should render the dashboard navigation link', () => {

    const compiled = fixture.nativeElement as HTMLElement;

    const link = compiled.querySelector('nav a');

    expect(link?.textContent?.trim()).toBe('Dashboard');

    expect(link?.getAttribute('href')).toBe('/dashboard');

  });

  it('should render the employees navigation link', () => {

    const compiled = fixture.nativeElement as HTMLElement;

    const link = compiled.querySelector(
      'nav a[href="/employees"]'
    );

    expect(link).not.toBeNull();

    expect(link?.textContent?.trim())
      .toBe('Mitarbeiter');

  });

  it('should render the accounts navigation link', () => {

    const compiled = fixture.nativeElement as HTMLElement;

    const link = compiled.querySelector(
      'nav a[href="/accounts"]'
    );

    expect(link).not.toBeNull();

    expect(link?.textContent?.trim())
      .toBe('Konten');

  });

  it('should render all available navigation links', () => {

    const compiled = fixture.nativeElement as HTMLElement;

    const links = compiled.querySelectorAll('nav a');

    expect(links.length).toBe(3);

  });

});