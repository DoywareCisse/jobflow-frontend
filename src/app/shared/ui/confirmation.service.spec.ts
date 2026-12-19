import { TestBed } from '@angular/core/testing';
import { DestroyRef, EnvironmentInjector, createEnvironmentInjector, signal } from '@angular/core';
import { Router, provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { afterEach,beforeEach,describe,expect,it,vi } from 'vitest';
import { ConfirmationService } from './confirmation.service';
import { AuthService } from '../../core/auth/auth.service';

describe('ConfirmationService',()=>{
 const user=signal<object|null>({accountId:1});let version=1;let service:ConfirmationService;
 beforeEach(()=>{user.set({accountId:1});version=1;TestBed.configureTestingModule({providers:[provideRouter([]),{provide:AuthService,useValue:{currentUser:user,getSessionVersion:()=>version}}]});service=TestBed.inject(ConfirmationService);TestBed.tick();});
 afterEach(()=>TestBed.resetTestingModule());
 it('does not act before confirmation and cancels without a write',()=>{const action=vi.fn();service.run('Confirm payment',action,TestBed.inject(DestroyRef));expect(action).not.toHaveBeenCalled();expect(service.message()).toBe('Confirm payment');service.answer(false);expect(action).not.toHaveBeenCalled();expect(service.message()).toBeNull();});
 it('accepts exactly once',()=>{const action=vi.fn();service.run('Confirm payment',action,TestBed.inject(DestroyRef));service.answer(true);service.answer(true);expect(action).toHaveBeenCalledTimes(1);});
 it('rejects a second pending dialog instead of applying its action',()=>{const first=vi.fn(),second=vi.fn();service.run('First',first,TestBed.inject(DestroyRef));service.run('Second',second,TestBed.inject(DestroyRef));expect(service.message()).toBe('First');service.answer(true);expect(first).toHaveBeenCalledTimes(1);expect(second).not.toHaveBeenCalled();});
 it('never applies a pending action to a changed session version',()=>{const action=vi.fn();service.run('Payment',action,TestBed.inject(DestroyRef));version++;service.answer(true);expect(action).not.toHaveBeenCalled();});
 it('closes and cancels after logout',()=>{const action=vi.fn();service.run('Archive',action,TestBed.inject(DestroyRef));user.set(null);TestBed.tick();expect(service.message()).toBeNull();service.answer(true);expect(action).not.toHaveBeenCalled();});
 it('cancels during a new navigation',async()=>{const result=firstValueFrom(service.confirm('Discard?'));await TestBed.inject(Router).navigateByUrl('/');expect(await result).toBe(false);});
 it('asks sequential leave questions and stops at cancellation',async()=>{const result=service.sequence([()=>service.confirm('First'),()=>service.confirm('Second')]);expect(typeof result).not.toBe('boolean');const answer=firstValueFrom(result as ReturnType<ConfirmationService['confirm']>);expect(service.message()).toBe('First');service.answer(true);expect(service.message()).toBe('Second');service.answer(false);expect(await answer).toBe(false);});
 it('closes a pending dialog when its initiating page is destroyed',()=>{const action=vi.fn();const page=createEnvironmentInjector([],TestBed.inject(EnvironmentInjector));service.run('Archive',action,page.get(DestroyRef));expect(service.message()).toBe('Archive');page.destroy();expect(service.message()).toBeNull();service.answer(true);expect(action).not.toHaveBeenCalled();});

});
