import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, map, of, startWith, Subject, switchMap } from 'rxjs';
import { CurrentUser } from '../../core/auth/auth.models';
import { AuthService } from '../../core/auth/auth.service';
import { ACCESS_POLICY, hasAllowedRole } from '../../core/auth/access-policy';
import { InvoiceService } from './invoice.service';
import { InvoiceDetail } from './invoice.models';
import { amountCents, formatCents } from '../assignments/intake-preview';
interface InvoiceSession {user:CurrentUser|null;version:number;allowed:boolean;}
@Component({selector:'app-invoice-detail',imports:[RouterLink],templateUrl:'./invoice-detail.html',styleUrl:'./invoice-detail.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class InvoiceDetailPage {
 private readonly route=inject(ActivatedRoute);private readonly auth=inject(AuthService);private readonly service=inject(InvoiceService);
 private readonly retryRequested=new Subject<void>();
 private readonly session=computed(()=>({user:this.auth.currentUser(),version:this.auth.getSessionVersion(),allowed:this.auth.isAuthenticated()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.invoices)}));
 private readonly routeId=signal<string|null>(null);
 private readonly raw=signal<{session:InvoiceSession;id:string|null;status:'loading'|'error'|'success';message?:string;retryable?:boolean;invoice?:InvoiceDetail}|null>(null);
 readonly allowed=computed(()=>this.session().allowed);
 readonly state=computed(()=>{const state=this.raw(),session=this.session();return state&&session.allowed&&state.session.user===session.user&&state.session.version===session.version&&state.id===this.routeId()?state:null;});
 readonly invoice=computed(()=>this.state()?.invoice??null);
 constructor(){
  combineLatest([this.route.paramMap.pipe(map(params=>{const id=params.get('id');this.routeId.set(id);return id;})),toObservable(this.session)])
   .pipe(switchMap(([raw,session])=>this.retryRequested.pipe(startWith(undefined),switchMap(()=>{
    if(!session.allowed)return of(null);
    const id=raw&&/^[1-9]\d*$/.test(raw)?Number(raw):NaN;
    if(!Number.isSafeInteger(id)||id<=0)return of({session,id:raw,status:'error' as const,message:'Ungültige Rechnungs-ID.',retryable:false});
    this.raw.set({session,id:raw,status:'loading'});
    return this.service.findById(id).pipe(map(invoice=>({session,id:raw,status:'success' as const,invoice})),catchError(error=>{
     const status=error instanceof HttpErrorResponse?error.status:0;
     return of({session,id:raw,status:'error' as const,retryable:![401,403,404].includes(status),message:status===403?'Keine Berechtigung für diese Rechnung.':status===404?'Rechnung nicht gefunden.':status===401?'Die Sitzung ist abgelaufen.':'Die Rechnung konnte nicht sicher geladen werden. Bitte erneut versuchen.'});
    }));
   }))),takeUntilDestroyed()).subscribe(state=>this.raw.set(state));
 }
 retry():void {if(this.allowed()&&this.state()?.status==='error'&&this.state()?.retryable)this.retryRequested.next();}
 money(value:number):string{return formatCents(amountCents(value)!);}
 quantity(value:number):string{return new Intl.NumberFormat('de-DE',{maximumFractionDigits:3}).format(value);}
 date(value:string|null):string {return value?value.split('-').reverse().join('.'):'—';}
 paidAt(value:string|null):string {return value?value.replace('T',' '):'—';}
 paymentStatus(invoice:InvoiceDetail):string{return invoice.cancelled?'Storniert':invoice.paid?'Bezahlt':invoice.amountPaid>0?'Teilweise bezahlt':'Offen';}
}
