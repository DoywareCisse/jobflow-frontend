import { ChangeDetectionStrategy,Component,computed,DestroyRef,effect,inject,input,signal,untracked } from '@angular/core';
import { FormControl,FormGroup,ReactiveFormsModule,Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed,toObservable } from '@angular/core/rxjs-interop';
import { catchError,map,of,startWith,Subject,switchMap } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { ACCESS_POLICY,hasAllowedRole } from '../../core/auth/access-policy';
import { PageResponse } from '../../shared/models/page-response';
import { InvoiceDetail } from './invoice.models';
import { PaymentEntry,paymentKindLabel,paymentMethodLabel } from './payment.models';
import { PaymentService } from './payment.service';
import { PaymentSubmissionService } from './payment-submission.service';
import { paymentCommand } from './payment-contract';
import { amountCents,formatCents } from '../assignments/intake-preview';
@Component({selector:'app-invoice-payments',imports:[ReactiveFormsModule,RouterLink],
 templateUrl:'./invoice-payments.html',styleUrl:'./invoice-payments.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class InvoicePayments {
 readonly invoice=input.required<InvoiceDetail>();readonly blocked=input(false);
 readonly submission=inject(PaymentSubmissionService);private readonly service=inject(PaymentService);
 private readonly auth=inject(AuthService);private readonly destroyRef=inject(DestroyRef);
 readonly form=new FormGroup({amount:new FormControl('',{nonNullable:true}),method:new FormControl('',{nonNullable:true,validators:Validators.required}),
  reference:new FormControl('',{nonNullable:true,validators:Validators.maxLength(120)})});
 readonly error=signal<string|null>(null);readonly journalOpen=signal(false);private readonly destroyed=signal(false);
 readonly currentPage=signal(0);private readonly reload=new Subject<{page:number;last:boolean}>();
 private readonly context=computed(()=>({id:this.invoice().id,user:this.auth.currentUser(),version:this.auth.getSessionVersion(),
  allowed:!this.destroyed()&&this.auth.isAuthenticated()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.invoices),open:this.journalOpen()}));
 readonly allowed=computed(()=>this.context().allowed);
 readonly canEnter=computed(()=>this.allowed()&&!this.blocked()&&this.submission.state().phase==='idle'&&!this.invoice().cancelled&&
  this.invoice().balance>0&&Number.isSafeInteger(this.invoice().paymentVersion)&&this.invoice().revision>=1);
 private readonly journalRaw=signal<{context:ReturnType<InvoicePayments['context']>;status:'loading'|'error'|'success';page?:PageResponse<PaymentEntry>}|null>(null);
 readonly journal=computed(()=>{const state=this.journalRaw(),c=this.context();return c.allowed&&c.open&&state&&
  state.context.id===c.id&&state.context.user===c.user&&state.context.version===c.version?state:null;});
 readonly ownCommand=computed(()=>{const state=this.submission.state();return state.phase!=='idle'&&state.attempt.invoiceId===this.invoice().id?state:null;});
 readonly otherCommand=computed(()=>{const state=this.submission.state();return state.phase!=='idle'&&state.attempt.invoiceId!==this.invoice().id?state:null;});
 readonly methodLabel=paymentMethodLabel;readonly kindLabel=paymentKindLabel;
 private processedKey='';private formContext='';private formUser=this.auth.currentUser();private lastAfterPayment=false;
 constructor(){
  this.destroyRef.onDestroy(()=>this.destroyed.set(true));
  effect(()=>{const c=this.context();untracked(()=>{
   const next=c.id+':'+c.version+':'+c.user?.accountId;if(next!==this.formContext||c.user!==this.formUser){this.form.reset();this.error.set(null);this.formContext=next;this.formUser=c.user;}
  });});
  effect(()=>{const state=this.submission.state();untracked(()=>{
   if(state.phase==='verified'&&state.attempt.invoiceId===this.invoice().id&&state.attempt.key!==this.processedKey){
    this.processedKey=state.attempt.key;this.form.reset();this.lastAfterPayment=true;this.journalOpen.set(true);this.currentPage.set(0);this.reload.next({page:0,last:true});
   }
  });});
  toObservable(this.context).pipe(switchMap(context=>{
   if(!context.allowed||!context.open)return of(null);
   return this.reload.pipe(startWith({page:0,last:this.lastAfterPayment}),switchMap(request=>{
    this.currentPage.set(request.page);this.journalRaw.set({context,status:'loading'});
    return this.service.list(context.id,request.page).pipe(switchMap(page=>{
     if(request.last&&page.totalPages>1){this.currentPage.set(page.totalPages-1);return this.service.list(context.id,page.totalPages-1);}
     return of(page);
    }),map(page=>({context,status:'success' as const,page})),catchError(()=>of({context,status:'error' as const})));
   }));
  }),takeUntilDestroyed(this.destroyRef)).subscribe(state=>{if(state?.status==='success')this.lastAfterPayment=false;this.journalRaw.set(state);});
 }
 fullBalance():void {if(this.canEnter()){const cents=amountCents(this.invoice().balance)!;this.form.controls.amount.setValue(String(cents/100n)+','+String(cents%100n).padStart(2,'0'));this.form.controls.amount.markAsDirty();}}
 submit():void {
  if(!this.canEnter())return;this.error.set(null);this.form.markAllAsTouched();const values=this.form.getRawValue();
  const bill=this.invoice(),user=this.auth.currentUser(),version=this.auth.getSessionVersion();
  const command=paymentCommand(bill,values.amount,values.method,values.reference);
  if(!command){this.error.set('Betrag größer als null und höchstens offener Rest, maximal zwei Nachkommastellen sowie eine Zahlungsart angeben. Referenz höchstens 120 Zeichen.');return;}
  if(!window.confirm('Zahlung von '+this.money(command.amount)+' FCFA per '+this.methodLabel(command.method)+' für Rechnung '+this.invoice().invoiceNumber+' erfassen? Nur tatsächlich erhaltenes Geld bestätigen.'))return;
  if(!this.canEnter()||this.invoice()!==bill||this.auth.currentUser()!==user||this.auth.getSessionVersion()!==version)return;
  if(!this.submission.start(bill,values.amount,values.method,values.reference))this.error.set('Zahlung konnte nicht vorbereitet werden. Sitzung und sichere Browserfunktionen prüfen.');
 }
 newPayment():void {if(this.allowed()&&!this.blocked()){this.submission.acknowledge();this.form.reset();this.error.set(null);}}
 openJournal():void {if(this.allowed())this.journalOpen.set(true);}
 refreshJournal():void {if(this.allowed()&&this.journalOpen()&&this.journal()?.status!=='loading')this.reload.next({page:this.currentPage(),last:false});}
 page(offset:number):void {const page=this.journal()?.page;if(!this.allowed()||this.journal()?.status!=='success'||!page)return;
  const next=page.number+offset;if(next>=0&&next<page.totalPages)this.reload.next({page:next,last:false});}
 money(value:number):string{return formatCents(amountCents(value)!);}
 entryAmount(entry:PaymentEntry):string{return (entry.kind==='REVERSAL'||entry.kind==='REFUND'?'-':'')+this.money(entry.amount);}
 timestamp(value:string):string {
  const date=new Date(value);return new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(date).replace(',','');
 }
 canLeave():boolean {return !this.allowed()||!this.canEnter()||!this.form.dirty||window.confirm('Nicht gesendete Zahlungsangaben verwerfen?');}
}
