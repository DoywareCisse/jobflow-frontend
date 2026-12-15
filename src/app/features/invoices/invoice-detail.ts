import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, map, of, startWith, Subject, switchMap, takeUntil } from 'rxjs';
import { CurrentUser } from '../../core/auth/auth.models';
import { AuthService } from '../../core/auth/auth.service';
import { ACCESS_POLICY, hasAllowedRole } from '../../core/auth/access-policy';
import { pageNumber } from './invoice-page';
import { InvoicePayments } from './invoice-payments';
import { PaymentSubmissionService } from './payment-submission.service';
import { InvoiceDelivery } from './invoice-delivery';
import { InvoiceService } from './invoice.service';
import { assignmentStatusLabel, AssignmentStatus, InvoiceDetail } from './invoice.models';
import { amountCents, formatCents } from '../assignments/intake-preview';
interface StatusAction {session:InvoiceSession;id:number;target:AssignmentStatus;phase:'sending'|'checking'|'uncertain'|'rejected'|'done';message:string;}
interface InvoiceSession {user:CurrentUser|null;version:number;allowed:boolean;}
@Component({selector:'app-invoice-detail',imports:[RouterLink,InvoiceDelivery,InvoicePayments],templateUrl:'./invoice-detail.html',styleUrl:'./invoice-detail.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class InvoiceDetailPage {
 private readonly destroyRef=inject(DestroyRef);
 private readonly route=inject(ActivatedRoute);private readonly auth=inject(AuthService);private readonly service=inject(InvoiceService);
 private readonly payments=inject(PaymentSubmissionService);
 private readonly paymentPanel=viewChild(InvoicePayments);
 readonly statusReady=computed(()=>!this.action()||this.action()?.phase==='done');
 private readonly cancelAction=new Subject<void>();
 private readonly cancelInvoiceRead=new Subject<void>();
 private readonly actionRaw=signal<StatusAction|null>(null);
 readonly action=computed(()=>{const a=this.actionRaw(),session=this.session();return a&&session.allowed&&session.user===a.session.user&&session.version===a.session.version&&this.routeId()===String(a.id)?a:null;});
 readonly actionBusy=computed(()=>this.action()?.phase==='sending'||this.action()?.phase==='checking');
 readonly nextStatus=computed<AssignmentStatus|null>(()=>{const bill=this.invoice();if(!bill||bill.cancelled||this.payments.blocking()||(this.action()?.phase==='uncertain'||this.action()?.phase==='rejected')||this.actionBusy())return null;return bill.assignmentStatus==='OPEN'?'IN_PROGRESS':bill.assignmentStatus==='IN_PROGRESS'?'COMPLETED':bill.assignmentStatus==='COMPLETED'?'COLLECTED':null;});
 private readonly retryRequested=new Subject<void>();
 private readonly session=computed(()=>({user:this.auth.currentUser(),version:this.auth.getSessionVersion(),allowed:this.auth.isAuthenticated()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.invoices)}));
 private readonly routeId=signal<string|null>(null);
 private readonly raw=signal<{session:InvoiceSession;id:string|null;status:'loading'|'error'|'success';message?:string;retryable?:boolean;invoice?:InvoiceDetail}|null>(null);
 readonly listPage=signal(0);
 readonly allowed=computed(()=>this.session().allowed);
 readonly state=computed(()=>{const state=this.raw(),session=this.session();return state&&session.allowed&&state.session.user===session.user&&state.session.version===session.version&&state.id===this.routeId()?state:null;});
 readonly canCommunicate=computed(()=>!this.payments.blocking()&&this.allowed()&&this.state()?.status==='success'&&(!this.action()||this.action()?.phase==='done'));
 readonly invoice=computed(()=>this.state()?.invoice??null);
 constructor(){
  this.payments.refreshed.pipe(takeUntilDestroyed()).subscribe(({session,invoice})=>{
   const current=this.session();if(current.allowed&&current.user===session.user&&current.version===session.version&&this.routeId()===String(invoice.id)){
    this.cancelInvoiceRead.next();
    const shown=this.invoice();
    // An overlapping route read may already have observed a later payment or correction.
    if(shown&&((shown.paymentVersion??-1)>(invoice.paymentVersion??-1)||shown.revision>invoice.revision))return;
    this.raw.set({session:current,id:String(invoice.id),status:'success',invoice});
   }
  });
  this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params=>this.listPage.set(pageNumber(params.get('listPage'))??0));
  combineLatest([this.route.paramMap.pipe(map(params=>{const id=params.get('id');this.routeId.set(id);return id;})),toObservable(this.session)])
   .pipe(switchMap(([raw,session])=>{this.cancelAction.next();this.actionRaw.set(null);return this.retryRequested.pipe(startWith(undefined),switchMap(()=>{
    if(!session.allowed)return of(null);
    const id=raw&&/^[1-9]\d*$/.test(raw)?Number(raw):NaN;
    if(!Number.isSafeInteger(id)||id<=0)return of({session,id:raw,status:'error' as const,message:'Ungültige Rechnungs-ID.',retryable:false});
    this.raw.set({session,id:raw,status:'loading'});
    return this.service.findById(id).pipe(takeUntil(this.cancelInvoiceRead),map(invoice=>({session,id:raw,status:'success' as const,invoice})),catchError(error=>{
     const status=error instanceof HttpErrorResponse?error.status:0;
     return of({session,id:raw,status:'error' as const,retryable:![401,403,404].includes(status),message:status===403?'Keine Berechtigung für diese Rechnung.':status===404?'Rechnung nicht gefunden.':status===401?'Die Sitzung ist abgelaufen.':'Die Rechnung konnte nicht sicher geladen werden. Bitte erneut versuchen.'});
    }));
   }));}),takeUntilDestroyed()).subscribe(state=>this.raw.set(state));
 }
 retry():void {if(this.allowed()&&this.state()?.status==='error'&&this.state()?.retryable)this.retryRequested.next();}
 statusLabel=assignmentStatusLabel;
 changeStatus():void {
  const bill=this.invoice(),target=this.nextStatus();if(!bill||!target||!this.allowed()||this.state()?.status!=='success')return;
  if(!window.confirm('Auftrag als „'+this.statusLabel(target)+'“ markieren?'))return;
  const action:StatusAction={session:this.session(),id:bill.id,target,phase:'sending',message:'Auftragsstatus wird gespeichert …'};this.actionRaw.set(action);
  this.service.changeAssignmentStatus(bill.assignmentId,target).pipe(takeUntil(this.cancelAction),takeUntilDestroyed(this.destroyRef)).subscribe({
   next:()=>{if(this.ownsAction(action))this.checkStatus(action);},
   error:(error:unknown)=>{if(!this.ownsAction(action))return;const rejected=error instanceof HttpErrorResponse&&[400,403,404,409,422].includes(error.status);this.actionRaw.set({...action,phase:rejected?'rejected':'uncertain',message:rejected?'Statusänderung abgelehnt. Aktuellen Stand neu laden.':'Änderung nicht bestätigt. Sie kann gespeichert sein. Aktuellen Stand laden; keine automatische Wiederholung.'});}
  });
 }
 verifyStatus():void {const action=this.action();if(action?.phase==='uncertain'||action?.phase==='rejected')this.checkStatus(action);}
 private ownsAction(action:StatusAction):boolean {const current=this.action();return current?.id===action.id&&current.target===action.target&&current.session===action.session;}
 private checkStatus(action:StatusAction):void {
  this.actionRaw.set({...action,phase:'checking',message:'Aktueller Auftragsstatus wird geprüft …'});
  this.service.findById(action.id).pipe(takeUntil(this.cancelAction),takeUntilDestroyed(this.destroyRef)).subscribe({
   next:invoice=>{if(!this.ownsAction(action))return;this.raw.set({session:action.session,id:String(action.id),status:'success',invoice});
    this.actionRaw.set({...action,phase:action.phase==='rejected'||invoice.assignmentStatus===action.target?'done':'uncertain',message:action.phase==='rejected'?'Aktueller Stand geladen; die Änderung wurde abgelehnt.':invoice.assignmentStatus===action.target?'Auftragsstatus bestätigt: '+this.statusLabel(action.target):'Der angeforderte Status ist noch nicht bestätigt. Aktuellen Stand erneut laden.'});},
   error:()=>{if(this.ownsAction(action))this.actionRaw.set({...action,phase:action.phase==='rejected'?'rejected':'uncertain',message:'Aktueller Stand nicht bestätigt. Bitte erneut laden.'});}
  });
 }
 canLeave():boolean {if(this.paymentPanel()?.canLeave()===false&&this.allowed())return false;return !this.actionBusy()||!this.allowed()||window.confirm('Die Statusänderung kann bereits gespeichert sein. Seite verlassen und den aktuellen Stand später erneut prüfen?');}
 money(value:number):string{return formatCents(amountCents(value)!);}
 quantity(value:number):string{return new Intl.NumberFormat('de-DE',{maximumFractionDigits:3}).format(value);}
 date(value:string|null):string {return value?value.split('-').reverse().join('.'):'—';}
 paidAt(value:string|null):string {return value?this.date(value.slice(0,10))+' '+value.slice(11,16):'—';}
 paymentStatus(invoice:InvoiceDetail):string{return invoice.cancelled?'Storniert':invoice.paid?'Bezahlt':invoice.amountPaid>0?'Teilweise bezahlt':'Offen';}
}
