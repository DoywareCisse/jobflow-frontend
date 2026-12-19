import { computed,DestroyRef,effect,inject,Injectable,signal,untracked } from '@angular/core';
import { HttpClient,HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject,takeUntil } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { ACCESS_POLICY,hasAllowedRole } from '../../core/auth/access-policy';
import { InvoiceService } from './invoice.service';
import { InvoiceDetail } from './invoice.models';
import { counterCommand,paymentCommand,validPaymentReceipt } from './payment-contract';
import { PaymentAttempt,PaymentCommand,PaymentInspection,PaymentOperation,PaymentSession,PaymentState } from './payment.models';
import { amountCents } from '../assignments/intake-preview';
/** One immutable in-memory payment command survives route changes, never logout or reload. */
@Injectable({providedIn:'root'})
export class PaymentSubmissionService {
 private readonly http=inject(HttpClient);private readonly auth=inject(AuthService);
 private readonly invoices=inject(InvoiceService);private readonly destroyRef=inject(DestroyRef);
 private readonly cancel=new Subject<void>();private readonly raw=signal<PaymentState>({phase:'idle'});
 private readonly invoiceRefreshed=new Subject<{session:PaymentSession;invoice:InvoiceDetail}>();
 readonly refreshed=this.invoiceRefreshed.asObservable();
 readonly state=computed<PaymentState>(()=>{const state=this.raw();return state.phase==='idle'||this.owns(state.attempt.session)?state:{phase:'idle'};});
 readonly blocking=computed(()=>!['idle','verified'].includes(this.state().phase));
 constructor(){
  const beforeUnload=(event:BeforeUnloadEvent)=>{if(this.blocking()){event.preventDefault();event.returnValue='';}};
  window.addEventListener('beforeunload',beforeUnload);this.destroyRef.onDestroy(()=>window.removeEventListener('beforeunload',beforeUnload));
  effect(()=>{this.auth.currentUser();this.auth.role();this.auth.isAuthenticated();untracked(()=>{
  const state=this.raw();if(state.phase!=='idle'&&!this.owns(state.attempt.session)){this.cancel.next();this.raw.set({phase:'idle'});}
 });});}
 private owns(session:PaymentSession):boolean {
  return this.auth.isAuthenticated()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.invoices)&&
   this.auth.currentUser()===session.user&&this.auth.getSessionVersion()===session.version;
 }
 start(bill:InvoiceDetail,amount:string,method:string,reference:string):boolean {
  const command=paymentCommand(bill,amount,method,reference);return command?this.begin(bill,command,'PAYMENT'):false;
 }
 startCounter(inspection:PaymentInspection,operation:'REVERSAL'|'REFUND',amount:string,method:string,reason:string,reference:string):boolean {
  const command=counterCommand(inspection,operation,amount,method,reason,reference);
  return command?this.begin(inspection.invoice,command,operation,inspection.payment.id):false;
 }
 private begin(bill:InvoiceDetail,command:PaymentCommand,operation:PaymentOperation,originalPaymentId?:number):boolean {
  const user=this.auth.currentUser(),session=user?{user,version:this.auth.getSessionVersion()}:null;
  if(this.state().phase!=='idle'||!session||!this.owns(session)||!Number.isSafeInteger(user?.accountId)||(user?.accountId??0)<=0)return false;
  let key:string;try{key=globalThis.crypto.randomUUID();}catch{return false;}
  if(this.raw().phase!=='idle')this.cancel.next();
  this.send(Object.freeze({session:Object.freeze(session),invoiceId:bill.id,invoiceNumber:bill.invoiceNumber,assignmentId:bill.assignmentId,
   amountReduction:bill.amountReduction??0,body:JSON.stringify(command),key,operation,originalPaymentId,cancelled:bill.cancelled}));return true;
 }
 replay():void {const state=this.state();if(state.phase==='uncertain'&&!state.receipt)this.send(state.attempt,true);}
 refresh():void {const state=this.state();if(state.phase==='rejected'||state.phase==='uncertain'&&state.receipt)this.check(state);}
 acknowledge():void {if(this.state().phase==='verified')this.raw.set({phase:'idle'});}
 private send(attempt:PaymentAttempt,previouslyUncertain=false):void {
  if(!this.owns(attempt.session))return;
  this.raw.set({phase:'sending',attempt,uncertain:previouslyUncertain,message:'Zahlung wird erfasst …'});
  const suffix=attempt.operation==='REVERSAL'?'/'+attempt.originalPaymentId+'/reversals':attempt.operation==='REFUND'?'/'+attempt.originalPaymentId+'/refunds':'';
  this.http.post<{status:unknown;data:unknown}>('/api/invoices/'+attempt.invoiceId+'/payments'+suffix,attempt.body,
   {headers:{'Content-Type':'application/json','Idempotency-Key':attempt.key}})
   .pipe(takeUntil(this.cancel),takeUntilDestroyed(this.destroyRef)).subscribe({
    next:response=>{
     if(!this.owns(attempt.session))return;
     if(response?.status!==true||!validPaymentReceipt(response.data,attempt)){
      this.raw.set({phase:'uncertain',attempt,uncertain:true,message:'Die Zahlungsantwort ist nicht eindeutig zugeordnet. Nur denselben Zahlungsauftrag erneut prüfen; keine neue Zahlung erfassen.'});return;
     }
     this.check({phase:'checking',attempt,receipt:response.data,uncertain:false,message:''});
    },
    error:(error:unknown)=>{
     if(!this.owns(attempt.session))return;
     const status=error instanceof HttpErrorResponse?error.status:0;
     const message=error instanceof HttpErrorResponse&&typeof error.error?.message==='string'?error.error.message:'';
     const uncertain=previouslyUncertain||![400,403,404,409,422].includes(status)||message.includes('Idempotency-Key was already used');
     this.raw.set({phase:uncertain?'uncertain':'rejected',attempt,uncertain,
      message:uncertain?'Ergebnis unklar. Die Zahlung kann gespeichert sein. Nur denselben Zahlungsauftrag bewusst erneut prüfen.':
       status===409?'Zahlung abgelehnt: Rechnungsstand geändert oder Betrag nicht verfügbar. Aktuellen Stand laden und neu bestätigen.':
       status===403?'Keine Berechtigung zur Zahlungserfassung. Aktuellen Stand laden.':'Zahlung abgelehnt. Aktuellen Rechnungsstand laden.'});
    }
   });
 }
 private check(state:Exclude<PaymentState,{phase:'idle'}>):void {
  const attempt=state.attempt;if(!this.owns(attempt.session))return;
  this.raw.set({...state,phase:'checking',message:state.receipt?'Zahlung bestätigt. Aktuelle Rechnung wird geladen …':'Aktuelle Rechnung wird geladen …'});
  this.invoices.findById(attempt.invoiceId).pipe(takeUntil(this.cancel),takeUntilDestroyed(this.destroyRef)).subscribe({
   next:invoice=>{
    if(!this.owns(attempt.session))return;
    const receipt=state.receipt;
    if(!Number.isSafeInteger(invoice.paymentVersion)||invoice.revision<1||invoice.invoiceNumber!==attempt.invoiceNumber||invoice.assignmentId!==attempt.assignmentId||
      receipt&&((invoice.paymentVersion??-1)<(receipt.invoice.paymentVersion??0)||invoice.revision<receipt.invoice.revision||
       invoice.paymentVersion===receipt.invoice.paymentVersion&&amountCents(invoice.amountPaid)!==amountCents(receipt.invoice.amountPaid))){this.failedRead(state);return;}
    this.raw.set({...state,phase:'verified',invoice,outcome:receipt?'recorded':'rejected',message:receipt?
     (attempt.operation==='REVERSAL'?'Fehlbuchung zurückgenommen.':attempt.operation==='REFUND'?'Erstattung erfasst.':'Zahlung erfasst.')+' Aktueller Rechnungsstand geladen.':'Aktueller Stand geladen. Die abgelehnte Zahlung wurde nicht als Erfolg gewertet.'});
    this.invoiceRefreshed.next({session:attempt.session,invoice});
   },error:()=>{if(this.owns(attempt.session))this.failedRead(state);}
  });
 }
 private failedRead(state:Exclude<PaymentState,{phase:'idle'}>):void {
  this.raw.set({...state,phase:state.receipt?'uncertain':'rejected',message:state.receipt?
   'Zahlung bestätigt, aktueller Rechnungsstand fehlt. Rechnung erneut laden; keine weitere Zahlung erfassen.':
   'Zahlung abgelehnt; aktueller Stand konnte nicht geladen werden. Erneut laden.'});
 }
}
