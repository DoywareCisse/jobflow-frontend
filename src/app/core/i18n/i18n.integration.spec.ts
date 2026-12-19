import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Login } from '../../features/auth/login/login';
import { AuthService } from '../auth/auth.service';
import { SessionLifecycleService } from '../auth/session-lifecycle.service';
import { I18nService, LANGUAGE_STORAGE_KEY } from './i18n.service';
describe('Language selection on employee sign-in',()=>{
 afterEach(()=>{TestBed.resetTestingModule();localStorage.setItem(LANGUAGE_STORAGE_KEY,'de');document.documentElement.lang='de';});
 it('switches without clearing entered credentials, sending HTTP or reloading the route',()=>{
  localStorage.removeItem(LANGUAGE_STORAGE_KEY);
  const login=vi.fn();
  TestBed.configureTestingModule({imports:[Login],providers:[provideRouter([]),{provide:AuthService,useValue:{login}},{provide:SessionLifecycleService,useValue:{beginLoginIdle:vi.fn()}}]});
  const fixture=TestBed.createComponent(Login);const root=fixture.nativeElement as HTMLElement;
  const render=()=>{fixture.detectChanges();TestBed.tick();fixture.detectChanges();};render();
  expect(root.querySelector('h1')?.textContent).toBe('Connexion');
  for(const [id,value] of [['phone','771234567'],['password','SyntheticPassword123!']]){const field=root.querySelector<HTMLInputElement>('#'+id)!;field.value=value;field.dispatchEvent(new Event('input',{bubbles:true}));}
  const picker=root.querySelector<HTMLSelectElement>('.language-select')!;
  expect([...picker.options].map(option=>option.value)).toEqual(['fr','en','de','wo']);
  expect(root.querySelector('.flag-preview svg')).not.toBeNull();
  expect(picker.getAttribute('aria-label')).toBe('Langue');
  expect(root.querySelector('.language-control')?.textContent?.trim()).not.toBe('Langue');
  expect(picker.options[3].textContent).toContain('Wolof');
  picker.value='en';picker.dispatchEvent(new Event('change',{bubbles:true}));render();
  expect(root.querySelector('h1')?.textContent).toBe('Sign in');expect(root.querySelector('label[for="password"]')?.textContent).toBe('Password');
  expect(root.querySelector<HTMLInputElement>('#password')?.value).toBe('SyntheticPassword123!');
  expect(fixture.componentInstance.loginForm.controls.loginPhone.value).toBe('771234567');
  picker.value='wo';picker.dispatchEvent(new Event('change',{bubbles:true}));render();
  expect(root.querySelector('.wolof-fallback')?.textContent).toContain('français');expect(root.querySelector('h1')?.textContent).toBe('Connexion');
  expect(TestBed.inject(I18nService).language()).toBe('wo');expect(document.documentElement.lang).toBe('fr');
  expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('wo');expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).not.toContain('SyntheticPassword');expect(login).not.toHaveBeenCalled();
 });
});
