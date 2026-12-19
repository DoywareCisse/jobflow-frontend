import { ChangeDetectionStrategy,Component,computed,inject,signal } from '@angular/core';
import { FormControl,FormGroup,ReactiveFormsModule } from '@angular/forms';
import { HttpClient,HttpParams } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { AppIcon } from '../../shared/ui/app-icon';
import { sessionResource } from '../../shared/workflow/session-resource';
import { dataOf,identifier,object,pageOf } from '../../shared/workflow/contracts';
import { FinanceOverview,FinanceMovement,MethodTotal } from './finance.models';
import { paymentKindLabel,paymentMethodLabel,PaymentEntry } from '../invoices/payment.models';
const methods=['CASH','ORANGE_MONEY','WAVE','UNSPECIFIED'];
const numeric=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&Number.isSafeInteger(Math.round(v*100));
const count=(v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
const iso=(v:unknown):v is string=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const total=(v:unknown):v is MethodTotal=>object(v)&&['recordedPayments','reversedPayments','effectiveReceipts','refunds','netReceipts','operatingPayouts','expenseRefunds','cashBasisResult'].every(key=>numeric(v[key]));
const movement=(v:unknown):v is FinanceMovement=>{
 if(!object(v)||!identifier(v['id'])||!identifier(v['invoiceId'])||typeof v['invoiceNumber']!=='string'||typeof v['invoiceArchived']!=='boolean'||!['PAYMENT','REFUND','REVERSAL','OPENING_BALANCE'].includes(String(v['kind']))||!methods.includes(String(v['method']))||!numeric(v['amount'])||v['amount']<=0||!numeric(v['cashImpact'])||typeof v['reversed']!=='boolean'||!iso(v['bookingDate'])||typeof v['recordedAt']!=='string'||Number.isNaN(Date.parse(v['recordedAt']))||typeof v['actorName']!=='string'||!(v['reason']===null||typeof v['reason']==='string')||!['MANUAL','INTAKE','LEGACY_API','MIGRATION'].includes(String(v['source'])))return false;
 const counter=v['kind']==='REFUND'||v['kind']==='REVERSAL';if(counter?!identifier(v['originalEntryId']):v['originalEntryId']!==null)return false;
 const expected=v['kind']==='REFUND'?-v['amount']:v['kind']==='PAYMENT'&&!v['reversed']&&v['source']!=='MIGRATION'?v['amount']:0;
 return Math.round(v['cashImpact']*100)===Math.round(expected*100);
};
export function todayInDakar():string {const parts=new Intl.DateTimeFormat('en',{timeZone:'Africa/Dakar',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(key=>parts.find(p=>p.type===key)!.value).join('-');}
@Component({selector:'app-finance-page',imports:[ReactiveFormsModule,RouterLink,AppIcon],templateUrl:'./finance-page.html',styleUrl:'./finance-page.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class FinancePage {
 readonly i18n=inject(I18nService);private readonly auth=inject(AuthService);private readonly http=inject(HttpClient);
 readonly allowed=computed(()=>this.auth.isAuthenticated()&&this.auth.role()==='ADMIN');
 readonly today=todayInDakar();readonly period=signal({from:this.today.slice(0,8)+'01',to:this.today,method:''});readonly index=signal(0);readonly error=signal(false);
 readonly form=new FormGroup({from:new FormControl(this.period().from,{nonNullable:true}),to:new FormControl(this.period().to,{nonNullable:true}),method:new FormControl('',{nonNullable:true})});
 readonly resource=sessionResource(this.allowed,computed(()=>JSON.stringify({...this.period(),page:this.index()})),()=>{
  const period=this.period(),page=this.index();const params=new HttpParams().set('from',period.from).set('to',period.to).set('method',period.method).set('page',page).set('size',20);
  return this.http.get<unknown>('/api/finance/overview',{params}).pipe(map(response=>dataOf<FinanceOverview>(response,(v):v is FinanceOverview=>{
   if(!object(v)||!object(v['summary'])||!total(v['summary'])||!object(v['dataQuality']))return false;
   const s=v['summary'],r=s['range'],q=v['dataQuality'];
   return object(r)&&r['from']===period.from&&r['to']===period.to&&r['method']===period.method&&r['timezone']==='Africa/Dakar'&&r['currency']==='FCFA'&&s['expensesIncluded']===true&&count(s['correctionsRecorded'])&&Array.isArray(s['methods'])&&s['methods'].every(row=>total(row)&&methods.includes(row.method))&&pageOf(v['movements'],page,20,movement)&&count(q['openingEntries'])&&numeric(q['openingAmount'])&&count(q['unspecifiedPayments']);
  })));
 });
 readonly result=this.resource.data;
 apply():void{if(!this.allowed())return;const value=this.form.getRawValue();const days=iso(value.from)&&iso(value.to)?(Date.parse(value.to)-Date.parse(value.from))/86400000:-1;
  if(days<0||days>365||value.from<'1900-01-01'||value.to>'9998-12-31'||!['',...methods].includes(value.method)){this.error.set(true);return;}
  this.error.set(false);if(this.index()===0&&JSON.stringify(this.period())===JSON.stringify(value)){this.refresh();return;}this.index.set(0);this.period.set(value);
 }
 preset(kind:'today'|'week'|'month'):void{if(!this.allowed())return;const today=todayInDakar();let from=today;if(kind==='month')from=today.slice(0,8)+'01';if(kind==='week'){const d=new Date(today+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);from=d.toISOString().slice(0,10);}this.form.patchValue({from,to:today});this.apply();}
 move(step:number):void{const p=this.result()?.movements;if(this.allowed()&&p&&!this.resource.loading()&&this.index()+step>=0&&this.index()+step<p.totalPages)this.index.update(index=>index+step);}
 refresh():void{if(this.allowed()&&!this.resource.loading())this.resource.refresh();}
 shortReference(value:string):string{return value.length>22?value.slice(0,4)+'…'+value.slice(-8):value;}
 money(value:number):string{return new Intl.NumberFormat(this.i18n.locale(),{minimumFractionDigits:2,maximumFractionDigits:2}).format(value)+' f';}
 method(value:string):string{return this.i18n.message(paymentMethodLabel(value as PaymentEntry['method']));}
 kind(value:string):string{return this.i18n.message(paymentKindLabel(value as PaymentEntry['kind']));}
 date(value:string):string{return value.split('-').reverse().join('.');}
 time(value:string):string {const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Dakar',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(value));return ['day','month','year'].map(key=>p.find(v=>v.type===key)!.value).join('.')+' '+['hour','minute'].map(key=>p.find(v=>v.type===key)!.value).join(':');}
}
