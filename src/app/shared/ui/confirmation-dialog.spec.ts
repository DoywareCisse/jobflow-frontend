import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { afterEach,beforeEach,describe,expect,it,vi } from 'vitest';
import { ConfirmationDialog } from './confirmation-dialog';
import { ConfirmationService } from './confirmation.service';
import { AuthService } from '../../core/auth/auth.service';

describe('ConfirmationDialog',()=>{
 const originalShow=Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype,'showModal'),originalClose=Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype,'close');
 beforeEach(()=>{Object.defineProperty(HTMLDialogElement.prototype,'showModal',{configurable:true,value:function(this:HTMLDialogElement){this.open=true;this.querySelector<HTMLButtonElement>('[autofocus]')?.focus();}});Object.defineProperty(HTMLDialogElement.prototype,'close',{configurable:true,value:function(this:HTMLDialogElement){this.open=false;}});TestBed.configureTestingModule({imports:[ConfirmationDialog],providers:[provideRouter([]),{provide:AuthService,useValue:{currentUser:signal(null),getSessionVersion:()=>1}}]});});
 afterEach(()=>{TestBed.resetTestingModule();vi.restoreAllMocks();if(originalShow)Object.defineProperty(HTMLDialogElement.prototype,'showModal',originalShow);else Reflect.deleteProperty(HTMLDialogElement.prototype,'showModal');if(originalClose)Object.defineProperty(HTMLDialogElement.prototype,'close',originalClose);else Reflect.deleteProperty(HTMLDialogElement.prototype,'close');});
 it('opens a labelled modal, initially focuses cancel and restores the trigger after Escape',()=>{
  const trigger=document.createElement('button');document.body.append(trigger);trigger.focus();
  try{const fixture=TestBed.createComponent(ConfirmationDialog);fixture.detectChanges();const answer=vi.fn();TestBed.inject(ConfirmationService).confirm('Synthetic invoice: 600 f').subscribe(answer);fixture.detectChanges();TestBed.tick();fixture.detectChanges();
   const dialog=fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;expect(dialog.open).toBe(true);expect(dialog.getAttribute('aria-describedby')).toBe('confirmation-message');expect(dialog.textContent).toContain('600 f');expect(document.activeElement).toBe(dialog.querySelector('[autofocus]'));
   dialog.dispatchEvent(new Event('cancel',{cancelable:true}));fixture.detectChanges();TestBed.tick();expect(answer).toHaveBeenCalledWith(false);expect(dialog.open).toBe(false);expect(document.activeElement).toBe(trigger);
  }finally{trigger.remove();}
 });
 it('confirms only through an explicit button click',()=>{const fixture=TestBed.createComponent(ConfirmationDialog);fixture.detectChanges();const answer=vi.fn();TestBed.inject(ConfirmationService).confirm('Save?').subscribe(answer);fixture.detectChanges();TestBed.tick();expect(answer).not.toHaveBeenCalled();fixture.nativeElement.querySelector('.confirm').click();expect(answer).toHaveBeenCalledWith(true);});
});
