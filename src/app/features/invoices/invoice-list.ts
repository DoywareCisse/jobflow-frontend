import { ChangeDetectionStrategy,Component,computed,inject,signal } from '@angular/core';
import { ActivatedRoute,Router,RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed,toObservable } from '@angular/core/rxjs-interop';
import { catchError,combineLatest,map,of,startWith,Subject,switchMap } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { CurrentUser } from '../../core/auth/auth.models';
import { ACCESS_POLICY,hasAllowedRole } from '../../core/auth/access-policy';
import { PageResponse } from '../../shared/models/page-response';
import { assignmentStatusLabel, InvoiceDetail } from './invoice.models';
import { InvoiceService } from './invoice.service';
import { pageNumber } from './invoice-page';
import { amountCents,formatCents } from '../assignments/intake-preview';
interface Session {user:CurrentUser|null;version:number;allowed:boolean;}
interface ListState {session:Session;page:number|null;status:'loading'|'success'|'error';data?:PageResponse<InvoiceDetail>;message?:string;retryable?:boolean;}
@Component({selector:'app-invoice-list',imports:[RouterLink],templateUrl:'./invoice-list.html',styleUrl:'./invoice-list.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class InvoiceListPage {
 private readonly auth=inject(AuthService);private readonly service=inject(InvoiceService);private readonly route=inject(ActivatedRoute);private readonly router=inject(Router);
 private readonly refresh=new Subject<void>();private readonly pageIndex=signal<number|null>(0);private readonly raw=signal<ListState|null>(null);
 private readonly session=computed<Session>(()=>({user:this.auth.currentUser(),version:this.auth.getSessionVersion(),allowed:this.auth.isAuthenticated()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.invoices)}));
 readonly allowed=computed(()=>this.session().allowed);
 readonly state=computed(()=>{const state=this.raw(),session=this.session();return state&&session.allowed&&state.session.user===session.user&&state.session.version===session.version&&state.page===this.pageIndex()?state:null;});
 readonly page=computed(()=>this.state()?.data??null);
 constructor(){
  combineLatest([this.route.queryParamMap.pipe(map(params=>{const page=pageNumber(params.get('page'));this.pageIndex.set(page);return page;})),toObservable(this.session)])
   .pipe(switchMap(([page,session])=>this.refresh.pipe(startWith(undefined),switchMap(()=>{
    if(!session.allowed)return of(null);
    if(page===null)return of<ListState>({session,page,status:'error',message:'Ungültige Seitennummer.',retryable:false});
    this.raw.set({session,page,status:'loading'});
    return this.service.findAll(page).pipe(map(data=>({session,page,status:'success' as const,data})),catchError(error=>{
     const status=error instanceof HttpErrorResponse?error.status:0;
     return of<ListState>({session,page,status:'error',retryable:![401,403].includes(status),message:status===403?'Keine Berechtigung für Rechnungen.':status===401?'Die Sitzung ist abgelaufen.':'Die Rechnungen konnten nicht sicher geladen werden.'});
    }));
   }))),takeUntilDestroyed()).subscribe(state=>this.raw.set(state));
 }
 changePage(page:number):void {
  const data=this.page();if(!this.allowed()||!data||this.state()?.status!=='success'||!Number.isSafeInteger(page)||page<0||page>=data.totalPages||page===data.number)return;
  void this.router.navigate(['/invoices'],{queryParams:page?{page}:{}});
 }
 firstPage():void {if(this.allowed()&&this.state()?.status!=='loading')void this.router.navigate(['/invoices']);}
 retry():void {if(this.allowed()&&this.state()?.retryable&&this.state()?.status==='error')this.refresh.next();}
 money(value:number):string{return formatCents(amountCents(value)!);}
 date(value:string|null):string{return value?value.split('-').reverse().join('.'):'—';}
 assignmentStatusLabel=assignmentStatusLabel;
 status(bill:InvoiceDetail):string{return bill.cancelled?'Storniert':bill.paid?'Bezahlt':bill.amountPaid>0?'Teilweise bezahlt':'Offen';}
}
