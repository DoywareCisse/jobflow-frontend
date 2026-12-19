import { I18nService } from '../../core/i18n/i18n.service';
import { ChangeDetectionStrategy,Component,computed,inject,signal } from '@angular/core';
import { FormControl,ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute,Router,RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed,toObservable } from '@angular/core/rxjs-interop';
import { catchError,combineLatest,map,of,startWith,Subject,switchMap } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { CurrentUser } from '../../core/auth/auth.models';
import { ACCESS_POLICY,hasAllowedRole } from '../../core/auth/access-policy';
import { PageResponse } from '../../shared/models/page-response';
import { assignmentStatusLabel, AssignmentStatus, InvoiceDetail } from './invoice.models';
import { InvoiceService } from './invoice.service';
import { pageNumber } from './invoice-page';
import { amountCents } from '../assignments/intake-preview';
interface Session {user:CurrentUser|null;version:number;allowed:boolean;}
interface ListState {q:string;payment:string;session:Session;page:number|null;status:'loading'|'success'|'error';data?:PageResponse<InvoiceDetail>;message?:string;retryable?:boolean;}
@Component({selector:'app-invoice-list',imports:[RouterLink,ReactiveFormsModule],templateUrl:'./invoice-list.html',styleUrl:'./invoice-list.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class InvoiceListPage {
 readonly i18n=inject(I18nService);
 private readonly auth=inject(AuthService);private readonly service=inject(InvoiceService);private readonly route=inject(ActivatedRoute);private readonly router=inject(Router);
 private readonly refresh=new Subject<void>();private readonly pageIndex=signal<number|null>(0);private readonly raw=signal<ListState|null>(null);
 private readonly session=computed<Session>(()=>({user:this.auth.currentUser(),version:this.auth.getSessionVersion(),allowed:this.auth.isAuthenticated()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.workflowRead)}));
 readonly query=new FormControl('',{nonNullable:true});readonly payment=new FormControl('',{nonNullable:true});readonly term=signal('');readonly filter=signal('');
 readonly paymentOptions=[{value:'',label:'Alle'},{value:'OPEN',label:'Offen'},{value:'PARTIAL',label:'Teilbezahlt'},{value:'PAID',label:'Bezahlt'},{value:'CANCELLED',label:'Storniert'}];
 readonly allowed=computed(()=>this.session().allowed);
 readonly state=computed(()=>{const state=this.raw(),session=this.session();return state&&session.allowed&&state.session.user===session.user&&state.session.version===session.version&&state.page===this.pageIndex()&&state.q===this.term()&&state.payment===this.filter()?state:null;});
 readonly page=computed(()=>this.state()?.data??null);
 constructor(){
  combineLatest([this.route.queryParamMap.pipe(map(params=>{const page=pageNumber(params.get('page')),q=(params.get('q')??'').trim(),payment=params.get('payment')??'';this.pageIndex.set(page);this.term.set(q);this.filter.set(payment);this.query.setValue(q);this.payment.setValue(payment);return {page,q,payment};})),toObservable(this.session)])
   .pipe(switchMap(([{page,q,payment},session])=>this.refresh.pipe(startWith(undefined),switchMap(()=>{
    if(!session.allowed)return of(null);
    if(q.length>100||!this.paymentOptions.some(option=>option.value===payment))return of<ListState>({session,page,q,payment,status:'error',message:'Ungültige Such- oder Filterangabe.',retryable:false});
    if(page===null)return of<ListState>({session,page,q,payment,status:'error',message:'Ungültige Seitennummer.',retryable:false});
    this.raw.set({session,page,q,payment,status:'loading'});
    return this.service.findAll(page,10,q,payment).pipe(map(data=>({session,page,q,payment,status:'success' as const,data})),catchError(error=>{
     const status=error instanceof HttpErrorResponse?error.status:0;
     return of<ListState>({session,page,q,payment,status:'error',retryable:![401,403].includes(status),message:status===403?'Keine Berechtigung für Rechnungen.':status===401?'Die Sitzung ist abgelaufen.':'Die Rechnungen konnten nicht sicher geladen werden.'});
    }));
   }))),takeUntilDestroyed()).subscribe(state=>this.raw.set(state));
 }
 private queryParams(page:number){return {...(page?{page}:{}),...(this.term()?{q:this.term()}:{}),...(this.filter()?{payment:this.filter()}:{})};}
 search():void {if(!this.allowed())return;const q=this.query.value.trim(),payment=this.payment.value;if(q===this.term()&&payment===this.filter()&&this.pageIndex()===0){this.reload();return;}void this.router.navigate(['/invoices'],{queryParams:{...(q?{q}:{}),...(payment?{payment}:{})}});}
 reload():void {if(this.allowed()&&this.state()?.status!=='loading')this.refresh.next();}
 detailParams(page:number){return {listPage:page,...(this.term()?{listQ:this.term()}:{}),...(this.filter()?{listPayment:this.filter()}:{})};}
 changePage(page:number):void {
  const data=this.page();if(!this.allowed()||!data||this.state()?.status!=='success'||!Number.isSafeInteger(page)||page<0||page>=data.totalPages||page===data.number)return;
  void this.router.navigate(['/invoices'],{queryParams:this.queryParams(page)});
 }
 firstPage():void {if(this.allowed()&&this.state()?.status!=='loading')void this.router.navigate(['/invoices'],{queryParams:this.queryParams(0)});}
 retry():void {if(this.allowed()&&this.state()?.retryable&&this.state()?.status==='error')this.refresh.next();}
 money(value:number):string{return this.i18n.money(amountCents(value)!);}
 date(value:string|null):string{return value?value.split('-').reverse().join('.'):'—';}
 assignmentStatusLabel=(status:AssignmentStatus)=>this.i18n.message(assignmentStatusLabel(status));
 status(bill:InvoiceDetail):string{return this.i18n.message(bill.cancelled?'Storniert':bill.paid?'Bezahlt':bill.amountPaid>0?'Teilweise bezahlt':'Offen');}
}
