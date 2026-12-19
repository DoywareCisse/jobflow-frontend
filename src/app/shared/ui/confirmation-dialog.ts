import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, effect, inject, viewChild } from '@angular/core';
import { ConfirmationService } from './confirmation.service';
import { I18nService } from '../../core/i18n/i18n.service';
@Component({selector:'app-confirmation-dialog',changeDetection:ChangeDetectionStrategy.OnPush,
 template:`<dialog #dialog aria-labelledby="confirmation-title" aria-describedby="confirmation-message" (cancel)="cancel($event)">
 <div class="dialog-heading"><span class="dialog-symbol" aria-hidden="true">?</span><h2 id="confirmation-title">{{i18n.text('management.confirmChange')}}</h2></div>
 <p id="confirmation-message">{{confirmations.message()}}</p>
 <footer><button type="button" autofocus (click)="confirmations.answer(false)">{{i18n.text('management.cancel')}}</button><button type="button" class="confirm" [class.destructive]="confirmations.destructive()" (click)="confirmations.answer(true)">{{i18n.text('management.confirmChange')}}</button></footer>
 </dialog>`,styleUrl:'./confirmation-dialog.scss'})
export class ConfirmationDialog implements AfterViewInit,OnDestroy {
 readonly confirmations=inject(ConfirmationService);readonly i18n=inject(I18nService);
 readonly dialog=viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
 private previous:HTMLElement|null=null;private ready=false;
 constructor(){effect(()=>{const message=this.confirmations.message();if(this.ready)this.sync(message);});}
 ngAfterViewInit():void{this.ready=true;this.sync(this.confirmations.message());}
 private sync(message:string|null):void{
  const dialog=this.dialog().nativeElement;
  if(message!==null&&!dialog.open){this.previous=document.activeElement instanceof HTMLElement?document.activeElement:null;dialog.showModal();}
  else if(message===null&&dialog.open){dialog.close();if(this.previous?.isConnected)this.previous.focus();this.previous=null;}
 }
 cancel(event:Event):void{event.preventDefault();this.confirmations.answer(false);}
 ngOnDestroy():void{this.confirmations.answer(false);}
}
