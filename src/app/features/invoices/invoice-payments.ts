import { ConfirmationService, LeaveDecision } from '../../shared/ui/confirmation.service';
import { DestroyRef as ConfirmationScope, inject as injectConfirmation } from '@angular/core';
import { AppIcon } from '../../shared/ui/app-icon';
import { I18nService } from '../../core/i18n/i18n.service';
import { ChangeDetectionStrategy,Component,computed,DestroyRef,effect,inject,input,output,signal,untracked } from '@angular/core';
import { FormControl,FormGroup,ReactiveFormsModule,Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed,toObservable } from '@angular/core/rxjs-interop';
import { catchError,map,of,startWith,Subject,switchMap,takeUntil } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { ACCESS_POLICY,hasAllowedRole } from '../../core/auth/access-policy';
import { PageResponse } from '../../shared/models/page-response';
import { InvoiceDetail } from './invoice.models';
import { PaymentEntry,PaymentInspection,paymentKindLabel,paymentMethodLabel } from './payment.models';
import { PaymentService } from './payment.service';
import { PaymentSubmissionService } from './payment-submission.service';
import { counterCommand,paymentCommand } from './payment-contract';
import { amountCents } from '../assignments/intake-preview';
@Component({selector:'app-invoice-payments',imports:[ReactiveFormsModule,RouterLink,AppIcon],
 templateUrl:'./invoice-payments.html',styleUrl:'./invoice-payments.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class InvoicePayments {
 private readonly confirmations=injectConfirmation(ConfirmationService);
 private readonly confirmationScope=injectConfirmation(ConfirmationScope);

 readonly i18n=inject(I18nService);
 readonly invoice=input.required<InvoiceDetail>();readonly blocked=input(false);readonly inspected=output<InvoiceDetail>();
 private readonly cancelInspection=new Subject<void>();
 private readonly counterRaw=signal<{id:number;user:ReturnType<AuthService['currentUser']>;version:number;operation:'REVERSAL'|'REFUND';status:'loading'|'ready'|'error';inspection?:PaymentInspection;message?:string}|null>(null);
 readonly counterForm=new FormGroup({amount:new FormControl('',{nonNullable:true}),method:new FormControl('',{nonNullable:true}),reason:new FormControl('',{nonNullable:true}),reference:new FormControl('',{nonNullable:true})});
 readonly counter=computed(()=>{const editor=this.counterRaw();return editor&&this.allowed()&&editor.id===this.invoice().id&&editor.user===this.auth.currentUser()&&editor.version===this.auth.getSessionVersion()?editor:null;});
 readonly counterReady=computed(()=>{const editor=this.counter(),bill=this.invoice(),snapshot=editor?.inspection?.invoice;
  return this.allowed()&&!this.blocked()&&this.submission.state().phase==='idle'&&editor?.status==='ready'&&!!snapshot&&
   snapshot.paymentVersion===bill.paymentVersion&&snapshot.revision===bill.revision&&snapshot.amountPaid===bill.amountPaid&&snapshot.amountTotal===bill.amountTotal&&snapshot.cancelled===bill.cancelled;});
 readonly submission=inject(PaymentSubmissionService);private readonly service=inject(PaymentService);
 private readonly auth=inject(AuthService);private readonly destroyRef=inject(DestroyRef);
 readonly form=new FormGroup({amount:new FormControl('',{nonNullable:true}),method:new FormControl('',{nonNullable:true,validators:Validators.required}),
  reference:new FormControl('',{nonNullable:true,validators:Validators.maxLength(120)})});
 readonly error=signal<string|null>(null);readonly journalOpen=signal(false);private readonly destroyed=signal(false);
 readonly currentPage=signal(0);private readonly reload=new Subject<{page:number;last:boolean}>();
 private readonly context=computed(()=>({id:this.invoice().id,user:this.auth.currentUser(),version:this.auth.getSessionVersion(),
  allowed:!this.destroyed()&&this.auth.isAuthenticated()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.invoices),open:this.journalOpen()}));
 readonly allowed=computed(()=>this.context().allowed);
 readonly canEnter=computed(()=>this.allowed()&&!this.blocked()&&this.submission.state().phase==='idle'&&!this.counter()&&!this.invoice().cancelled&&
  this.invoice().balance>0&&Number.isSafeInteger(this.invoice().paymentVersion)&&this.invoice().revision>=1);
 private readonly journalRaw=signal<{context:ReturnType<InvoicePayments['context']>;status:'loading'|'error'|'success';page?:PageResponse<PaymentEntry>}|null>(null);
 readonly journal=computed(()=>{const state=this.journalRaw(),c=this.context();return c.allowed&&c.open&&state&&
  state.context.id===c.id&&state.context.user===c.user&&state.context.version===c.version?state:null;});
 readonly ownCommand=computed(()=>{const state=this.submission.state();return state.phase!=='idle'&&state.attempt.invoiceId===this.invoice().id?state:null;});
 readonly otherCommand=computed(()=>{const state=this.submission.state();return state.phase!=='idle'&&state.attempt.invoiceId!==this.invoice().id?state:null;});
 readonly methodLabel=(method:Parameters<typeof paymentMethodLabel>[0])=>this.i18n.message(paymentMethodLabel(method));readonly kindLabel=(kind:Parameters<typeof paymentKindLabel>[0])=>this.i18n.message(paymentKindLabel(kind));
 private processedKey='';private formContext='';private formUser=this.auth.currentUser();private lastAfterPayment=false;
 constructor(){
  this.destroyRef.onDestroy(()=>this.destroyed.set(true));
  effect(()=>{const c=this.context();untracked(()=>{
   const next=c.id+':'+c.version+':'+c.user?.accountId;if(next!==this.formContext||c.user!==this.formUser){this.cancelInspection.next();this.counterRaw.set(null);this.counterForm.reset();this.form.reset();this.error.set(null);this.formContext=next;this.formUser=c.user;}
  });});
  effect(()=>{const state=this.submission.state();untracked(()=>{
   if(state.phase==='verified'&&state.attempt.invoiceId===this.invoice().id&&state.attempt.key!==this.processedKey){
    this.processedKey=state.attempt.key;this.cancelInspection.next();this.counterRaw.set(null);this.counterForm.reset();this.form.reset();this.lastAfterPayment=true;this.journalOpen.set(true);this.currentPage.set(0);this.reload.next({page:0,last:true});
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
 inspect(entry:PaymentEntry,operation:'REVERSAL'|'REFUND'):void {
  if(!this.allowed()||this.blocked()||this.submission.state().phase!=='idle'||!['PAYMENT','OPENING_BALANCE'].includes(entry.kind)||entry.invoiceId!==this.invoice().id)return;

const proceed=()=>{
  this.cancelInspection.next();this.counterForm.reset();this.error.set(null);
  const bill=this.invoice(),user=this.auth.currentUser(),version=this.auth.getSessionVersion();
  this.counterRaw.set({id:bill.id,user,version,operation,status:'loading'});
  this.service.inspect(bill.id,entry.id).pipe(takeUntil(this.cancelInspection),takeUntilDestroyed(this.destroyRef)).subscribe({
   next:inspection=>{
    if(!this.allowed()||this.auth.currentUser()!==user||this.auth.getSessionVersion()!==version)return;
    if(this.blocked()||this.invoice()!==bill){this.counterRaw.set({id:bill.id,user,version,operation,status:'error',message:'Rechnung zwischenzeitlich neu geladen. Buchung erneut prüfen.'});return;}
    this.counterRaw.set({id:bill.id,user,version,operation,status:'ready',inspection});
    const cents=amountCents(operation==='REVERSAL'?inspection.payment.amount:inspection.availableAmount)!;
    this.counterForm.setValue({amount:operation==='REVERSAL'?String(cents/100n)+','+String(cents%100n).padStart(2,'0'):'',method:operation==='REVERSAL'?inspection.payment.method:'',reason:'',reference:''});
    this.inspected.emit(inspection.invoice);
   },error:()=>{if(this.allowed()&&this.auth.currentUser()===user&&this.auth.getSessionVersion()===version)this.counterRaw.set({id:bill.id,user,version,operation,status:'error',message:'Buchung konnte nicht aktuell geprüft werden. Journal neu laden und erneut wählen.'});}
  });

};
if(this.counterForm.dirty)this.confirmations.run(this.i18n.message('Nicht gesendete Korrekturangaben verwerfen?'),proceed,this.confirmationScope);else proceed();
}
 closeCounter():void {

const proceed=()=>{
  this.cancelInspection.next();this.counterRaw.set(null);this.counterForm.reset();this.error.set(null);

};
if(this.counterForm.dirty)this.confirmations.run(this.i18n.message('Nicht gesendete Korrekturangaben verwerfen?'),proceed,this.confirmationScope);else proceed();
}
 submitCounter():void {
  const editor=this.counter(),inspection=editor?.inspection;if(!editor||!inspection||!this.counterReady())return;
  const values=this.counterForm.getRawValue(),command=counterCommand(inspection,editor.operation,values.amount,values.method,values.reason,values.reference);
  if(!command){this.error.set('Betrag, verfügbare Ursprungszahlung, Zahlungsart und Pflichtgrund prüfen. Rücknahme nur vollständig und unberührt; Grund maximal 500, Referenz maximal 120 Zeichen.');return;}
  const user=this.auth.currentUser(),version=this.auth.getSessionVersion();
  const explanation=editor.operation==='REVERSAL'?'Fehlbuchung zurücknehmen; es wird kein Geld zurückgezahlt.':inspection.invoice.cancelled?
   'Tatsächlich zurückgezahltes Geld erfassen. Auftrag bleibt storniert; Rest bleibt null.':'Preis und Nettobezahlt werden gleich stark reduziert. Tatsächliche Rückzahlung erfassen; kein neuer Rest für den erlassenen Betrag.';

this.confirmations.run(this.i18n.message('{explanation} Betrag: {amount} f. Grund: {reason}',{explanation:this.i18n.message(explanation),amount:this.money(command.amount),reason:command.reason!}),()=>{
  if(!this.counterReady()||this.counter()!==editor||this.auth.currentUser()!==user||this.auth.getSessionVersion()!==version)return;
  if(!this.submission.startCounter(inspection,editor.operation,values.amount,values.method,values.reason,values.reference))this.error.set('Vorgang konnte nicht vorbereitet werden. Aktuellen Stand prüfen.');

},this.confirmationScope,true);
}
 fullBalance():void {if(this.canEnter()){const cents=amountCents(this.invoice().balance)!;this.form.controls.amount.setValue(String(cents/100n)+','+String(cents%100n).padStart(2,'0'));this.form.controls.amount.markAsDirty();}}
 submit():void {
  if(!this.canEnter())return;this.error.set(null);this.form.markAllAsTouched();const values=this.form.getRawValue();
  const bill=this.invoice(),user=this.auth.currentUser(),version=this.auth.getSessionVersion();
  const command=paymentCommand(bill,values.amount,values.method,values.reference);
  if(!command){this.error.set('Betrag größer als null und höchstens offener Rest, maximal zwei Nachkommastellen sowie eine Zahlungsart angeben. Referenz höchstens 120 Zeichen.');return;}

this.confirmations.run(this.i18n.message('Zahlung von {amount} f per {method} für Rechnung {number} erfassen? Nur tatsächlich erhaltenes Geld bestätigen.',{amount:this.money(command.amount),method:this.methodLabel(command.method),number:this.invoice().invoiceNumber}),()=>{if(this.invoice()!==bill)return;
  if(!this.canEnter()||this.invoice()!==bill||this.auth.currentUser()!==user||this.auth.getSessionVersion()!==version)return;
  if(!this.submission.start(bill,values.amount,values.method,values.reference))this.error.set('Zahlung konnte nicht vorbereitet werden. Sitzung und sichere Browserfunktionen prüfen.');

},this.confirmationScope);
}
 newPayment():void {if(this.allowed()&&!this.blocked()){this.submission.acknowledge();this.form.reset();this.error.set(null);}}
 openJournal():void {if(this.allowed())this.journalOpen.set(true);}
 refreshJournal():void {if(this.allowed()&&this.journalOpen()&&this.journal()?.status!=='loading')this.reload.next({page:this.currentPage(),last:false});}
 page(offset:number):void {const page=this.journal()?.page;if(!this.allowed()||this.journal()?.status!=='success'||!page)return;
  const next=page.number+offset;if(next>=0&&next<page.totalPages)this.reload.next({page:next,last:false});}
 money(value:number):string{return this.i18n.money(amountCents(value)!);}
 entryAmount(entry:PaymentEntry):string{return (entry.kind==='REVERSAL'||entry.kind==='REFUND'?'-':'')+this.money(entry.amount);}
 timestamp(value:string):string {
  const date=new Date(value);return new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(date).replace(',','');
 }
 canLeave():LeaveDecision {return this.confirmations.sequence([()=>!this.allowed()||!this.counterForm.dirty||this.confirmations.confirm(this.i18n.message('Nicht gesendete Korrekturangaben verwerfen?')),()=>!this.allowed()||!this.canEnter()||!this.form.dirty||this.confirmations.confirm(this.i18n.message('Nicht gesendete Zahlungsangaben verwerfen?'))]);}
}
