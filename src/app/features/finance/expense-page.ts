import { ChangeDetectionStrategy,Component,DestroyRef,computed,effect,inject,signal,untracked } from '@angular/core';
import { ActivatedRoute,Router,RouterLink } from '@angular/router';
import { FormControl,FormGroup,ReactiveFormsModule,Validators } from '@angular/forms';
import { combineLatest,debounceTime,distinctUntilChanged } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { AppIcon } from '../../shared/ui/app-icon';
import { ConfirmationService,LeaveDecision } from '../../shared/ui/confirmation.service';
import { sessionResource } from '../../shared/workflow/session-resource';
import { routeId } from '../../shared/workflow/contracts';
import { ExpenseApi,ExpenseEntry } from './expense-api';
import { ExpenseSubmissionService } from './expense-submission.service';
import { FinanceCommandLock } from './finance-command-lock';
import { expenseAmount } from './finance-amount';
export { expenseAmount } from './finance-amount';
import { todayInDakar } from './finance-page';
import { paymentMethodLabel,PaymentEntry } from '../invoices/payment.models';
@Component({selector:'app-expense-page',imports:[RouterLink,ReactiveFormsModule,AppIcon],templateUrl:'./expense-page.html',styleUrl:'./expense-page.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class ExpensePage {
 readonly commands=inject(FinanceCommandLock);
 readonly i18n=inject(I18nService);private readonly auth=inject(AuthService);private readonly api=inject(ExpenseApi);private readonly route=inject(ActivatedRoute);private readonly router=inject(Router);private readonly destroy=inject(DestroyRef);private readonly confirmations=inject(ConfirmationService);readonly submission=inject(ExpenseSubmissionService);
 readonly allowed=computed(()=>this.auth.isAuthenticated()&&this.auth.role()==='ADMIN');readonly id=signal<number|null>(null);readonly creating=signal(false);readonly page=signal(0);readonly paymentPage=signal(0);readonly eventPage=signal(0);readonly term=signal('');readonly status=signal('');readonly query=new FormControl('',{nonNullable:true});readonly error=signal(false);readonly counter=signal<{entry:ExpenseEntry;kind:'REVERSAL'|'REFUND'}|null>(null);readonly cancelling=signal(false);
 readonly listMode=computed(()=>!this.creating()&&this.id()===null);
 readonly categories=sessionResource(this.allowed,signal('categories'),()=>this.api.categories());
 readonly list=sessionResource(computed(()=>this.allowed()&&this.listMode()),computed(()=>JSON.stringify({page:this.page(),term:this.term(),status:this.status()})),()=>this.api.list(this.page(),this.term(),this.status()));
 readonly detail=sessionResource(computed(()=>this.allowed()&&this.id()!==null),computed(()=>String(this.id())),()=>this.api.read(this.id()!));
 readonly journal=sessionResource(computed(()=>this.allowed()&&this.id()!==null),computed(()=>this.id()+':'+this.paymentPage()),()=>this.api.entries(this.id()!,this.paymentPage()));
 readonly events=sessionResource(computed(()=>this.allowed()&&this.id()!==null),computed(()=>this.id()+':'+this.eventPage()),()=>this.api.events(this.id()!,this.eventPage()));
 readonly idle=computed(()=>this.submission.state().phase==='idle'&&!this.commands.current());readonly mutable=computed(()=>this.allowed()&&this.idle()&&!this.detail.data()?.cancelled);
 readonly form=new FormGroup({categoryId:new FormControl('',{nonNullable:true,validators:Validators.required}),description:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.maxLength(255)]}),recipient:new FormControl('',{nonNullable:true,validators:Validators.maxLength(255)}),amountDue:new FormControl('',{nonNullable:true,validators:Validators.required}),documentDate:new FormControl(todayInDakar(),{nonNullable:true,validators:Validators.required}),dueDate:new FormControl('',{nonNullable:true}),reference:new FormControl('',{nonNullable:true,validators:Validators.maxLength(120)}),reason:new FormControl('',{nonNullable:true,validators:Validators.maxLength(500)})});
 readonly payment=new FormGroup({amount:new FormControl('',{nonNullable:true}),method:new FormControl('',{nonNullable:true}),reason:new FormControl('',{nonNullable:true}),reference:new FormControl('',{nonNullable:true})});readonly cancelReason=new FormControl('',{nonNullable:true});private processed='';
 constructor(){combineLatest([this.route.paramMap,this.route.data]).pipe(takeUntilDestroyed()).subscribe(([params,data])=>{this.id.set(routeId(params.get('id')));this.creating.set(data['create']===true);this.counter.set(null);this.cancelling.set(false);this.page.set(0);this.paymentPage.set(0);this.eventPage.set(0);this.payment.reset();this.error.set(false);});
  this.query.valueChanges.pipe(debounceTime(300),distinctUntilChanged(),takeUntilDestroyed()).subscribe(value=>{if(this.allowed()){this.page.set(0);this.term.set(value.trim().slice(0,100));}});
  effect(()=>{const e=this.detail.data();const categories=this.categories.data();untracked(()=>{if(e){this.form.reset({categoryId:String(categories?.find(c=>c.code===e.category)?.id??''),description:e.description,recipient:e.recipient??'',amountDue:String(e.amountDue),documentDate:e.documentDate,dueDate:e.dueDate??'',reference:e.reference??'',reason:''});}else if(this.creating()){this.form.reset({categoryId:'',description:'',recipient:'',amountDue:'',documentDate:todayInDakar(),dueDate:'',reference:'',reason:''});}});});
  effect(()=>{const s=this.submission.state();untracked(()=>{if(!this.allowed()||s.phase!=='verified'||!s.expense||this.processed===s.attempt.key)return;this.processed=s.attempt.key;this.form.markAsPristine();this.payment.reset();this.cancelReason.reset('');this.counter.set(null);this.cancelling.set(false);if(this.creating()&&s.recorded&&s.attempt.method==='POST'&&s.attempt.url==='/api/finance/expenses'){void this.router.navigate(['/finance/expenses',s.expense.id]);}else this.refresh(true);});});
 }
 money(value:number):string{return new Intl.NumberFormat(this.i18n.locale(),{minimumFractionDigits:2,maximumFractionDigits:2}).format(value)+' f';}
 date(value:string|null):string{return value?value.split('-').reverse().join('.'):'—';}
 time(value:string):string{return new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Dakar',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(value)).replaceAll('/','.').replace(',','');}
 method(value:string):string{return this.i18n.message(paymentMethodLabel(value as PaymentEntry['method']));}
 category(code:string):string{return ['RENT','ELECTRICITY','WATER','SUPPLIES','REPAIR','TRANSPORT','FEES','OTHER'].includes(code)?this.i18n.text(('expense.category.'+code) as 'expense.category.RENT'):code;}
 label(status:string):string{return this.i18n.text(('expense.status.'+status) as 'expense.status.OPEN');}
 kind(kind:string):string{return this.i18n.text(('expense.kind.'+kind) as 'expense.kind.PAYOUT');}
 phaseLabel(phase:string):string{return this.i18n.text(('expense.state.'+phase) as 'expense.state.sending');}
 snapshot(value:string|null):string{if(!value)return '—';try{const e=JSON.parse(value);return `${e.description} · ${this.money(e.amountDue)} · ${this.money(e.netPaid)} / ${this.money(e.balance)} · ${this.label(e.status)} · v${e.version}`;}catch{return '—';}}
 refresh(force=false):void{if(!this.allowed())return;const load=()=>{if(!this.allowed())return;if(this.listMode())this.list.refresh();else{this.detail.refresh();this.journal.refresh();this.events.refresh();}};if(!force&&(this.form.dirty||this.payment.dirty))this.confirmations.run(this.i18n.text('expense.leaveDraft'),load,this.destroy);else load();}
 filterStatus(value:string):void{if(this.allowed()&&['','OPEN','PARTIAL','PAID','CANCELLED'].includes(value)){this.page.set(0);this.status.set(value);}}
 move(type:'list'|'journal'|'events',step:number):void{if(!this.allowed())return;const r=type==='list'?this.list:type==='journal'?this.journal:this.events;const index=type==='list'?this.page:type==='journal'?this.paymentPage:this.eventPage;const result=r.data();if(result&&!r.loading()&&index()+step>=0&&index()+step<result.totalPages)index.update(n=>n+step);}
 save():void{if(!this.mutable())return;const before=this.detail.data();const v=this.form.getRawValue(),amount=expenseAmount(v.amountDue);this.error.set(false);const categoryId=Number(v.categoryId);if(this.form.invalid||!v.description.trim()||amount===null||this.creating()&&amount<=0||before&&amount<before.netPaid||!this.categories.data()?.some(c=>c.id===categoryId)||!v.documentDate||v.documentDate>todayInDakar()||before&&!v.reason.trim()){this.form.markAllAsTouched();this.error.set(true);return;}
  const body={categoryId,description:v.description.trim(),recipient:v.recipient.trim()||null,amountDue:amount,documentDate:v.documentDate,dueDate:v.dueDate||null,reference:v.reference.trim()||null,...(before?{expectedVersion:before.version,reason:v.reason.trim()}:{})};const creating=this.creating();this.confirmations.run(this.i18n.text('expense.confirmSave')+'\n'+v.description+' · '+this.money(amount),()=>{if(!this.mutable()||this.detail.data()!==before||this.creating()!==creating)return;this.begin(before?'PUT':'POST','/api/finance/expenses'+(before?'/'+before.id:''),body,before?.id??null);},this.destroy);
 }
 inspect(entry:ExpenseEntry,kind:'REVERSAL'|'REFUND'):void{if(!this.allowed()||!this.idle()||this.submission.blocking()||entry.kind!=='PAYOUT'||entry.availableAmount<=0||kind==='REVERSAL'&&!entry.reversible)return;this.counter.set({entry,kind});this.cancelling.set(false);this.payment.reset({amount:kind==='REVERSAL'?String(entry.amount):'',method:kind==='REVERSAL'?entry.method:'',reason:'',reference:''});this.error.set(false);}
 closeCounter():void{this.counter.set(null);this.payment.reset();this.error.set(false);}
 previewTotal():number|null{const e=this.detail.data(),c=this.counter(),amount=expenseAmount(this.payment.controls.amount.value);return e&&c?.kind==='REFUND'&&amount!==null&&amount<=c.entry.availableAmount&&amount<=e.netPaid?(e.cancelled?e.amountDue:e.amountDue-amount):null;}
 previewNet():number|null{const e=this.detail.data(),c=this.counter(),amount=expenseAmount(this.payment.controls.amount.value);return e&&c&&amount!==null&&amount<=c.entry.availableAmount&&amount<=e.netPaid?e.netPaid-amount:null;}
 submitPayment():void{const e=this.detail.data();if(!this.allowed()||!e||!this.idle())return;const c=this.counter(),v=this.payment.getRawValue(),amount=expenseAmount(v.amount);this.error.set(false);if(amount===null||amount<=0||!['CASH','ORANGE_MONEY','WAVE'].includes(v.method)||v.reason.length>500||v.reference.length>120||c&&(!v.reason.trim()||amount>c.entry.availableAmount||c.kind==='REVERSAL'&&(!c.entry.reversible||amount!==c.entry.amount||v.method!==c.entry.method))||!c&&(e.cancelled||amount>e.balance)){this.error.set(true);return;}
  const body={expectedVersion:e.version,amount,method:v.method,reason:v.reason.trim()||null,reference:v.reference.trim()||null};const suffix=c?'/'+c.entry.id+(c.kind==='REVERSAL'?'/reversals':'/refunds'):'';const message=this.i18n.text(c?c.kind==='REVERSAL'?'expense.confirmReverse':'expense.confirmRefund':'expense.confirmPay')+'\n'+this.money(amount)+' · '+this.method(v.method)+(v.reason?'\n'+v.reason:'')+(c?.kind==='REFUND'?'\n'+this.i18n.text('expense.amountDue')+': '+this.money(e.cancelled?e.amountDue:e.amountDue-amount)+' · '+this.i18n.text('expense.netPaid')+': '+this.money(e.netPaid-amount)+' · '+this.i18n.text('expense.balance')+': '+this.money(e.balance):'');this.confirmations.run(message,()=>{if(!this.allowed()||!this.idle()||this.detail.data()!==e||this.counter()!==c)return;this.begin('POST','/api/finance/expenses/'+e.id+'/payments'+suffix,body,e.id);},this.destroy,!!c);
 }
 cancelExpense():void{const e=this.detail.data(),reason=this.cancelReason.value.trim();if(!this.mutable()||!e)return;if(!reason||reason.length>500){this.error.set(true);return;}this.confirmations.run(this.i18n.text('expense.confirmCancel')+'\n'+reason,()=>{if(!this.mutable()||this.detail.data()!==e)return;this.begin('POST','/api/finance/expenses/'+e.id+'/cancel',{expectedVersion:e.version,reason},e.id);},this.destroy,true);}
 private begin(method:'POST'|'PUT',url:string,body:unknown,id:number|null){if(!this.submission.start(method,url,body,id))this.error.set(true);}
 acknowledge():void{this.submission.acknowledge();this.refresh(true);}
 canLeave():LeaveDecision{if(!this.allowed())return true;if(this.submission.blocking())return this.confirmations.confirm(this.i18n.text('expense.leaveUncertain'));return !this.form.dirty&&!this.payment.dirty||this.confirmations.confirm(this.i18n.text('expense.leaveDraft'));}
}
