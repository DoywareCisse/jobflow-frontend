import { amountCents, MAX_AMOUNT_CENTS } from '../assignments/intake-preview';
import { PageResponse } from '../../shared/models/page-response';
import { InvoiceDetail } from './invoice.models';
import { validInvoice } from './invoice.service';
import { PaymentAttempt,PaymentCommand,PaymentEntry,PaymentMethod,PaymentReceipt } from './payment.models';
const record=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const id=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0;
const version=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
const text=(v:unknown,max:number)=>v===null||typeof v==='string'&&v.length<=max;
export function paymentInputCents(value:string):bigint|null {
 const input=value.trim();if(!/^\d{1,10}(?:[.,]\d{1,2})?$/.test(input))return null;
 const [whole,fraction='']=input.replace(',','.').split('.');
 const cents=BigInt(whole)*100n+BigInt(fraction.padEnd(2,'0'));
 return cents>0n&&cents<=MAX_AMOUNT_CENTS?cents:null;
}
export function paymentCommand(bill:InvoiceDetail,amount:string,method:string,reference:string):PaymentCommand|null {
 const cents=paymentInputCents(amount),balance=amountCents(bill.balance);
 if(!validInvoice(bill,bill.id)||!version(bill.paymentVersion)||bill.revision<1||bill.cancelled||
 cents===null||balance===null||cents>balance||!['CASH','ORANGE_MONEY','WAVE'].includes(method)||reference.trim().length>120)return null;
 return {amount:Number(cents)/100,method:method as PaymentMethod,reason:null,reference:reference.trim()||null,
 expected:{total:bill.amountTotal,paid:bill.amountPaid,revision:bill.revision,paymentVersion:bill.paymentVersion}};
}
function timestamp(value:unknown,utc:boolean):boolean {
 if(typeof value!=='string')return false;
 const match=/^(\d{4}-\d{2}-\d{2})T([0-2]\d):([0-5]\d):([0-5]\d)(?:\.\d{1,9})?(Z)?$/.exec(value);
 if(!match||Number(match[2])>23||!!match[5]!==utc)return false;
 const date=new Date(match[1]+'T00:00:00Z');return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===match[1];
}
export function validPaymentEntry(value:unknown,invoiceId:number):value is PaymentEntry {
 if(!record(value)||!id(value['id'])||value['invoiceId']!==invoiceId||!id(invoiceId)||
 !['PAYMENT','REVERSAL','REFUND','OPENING_BALANCE'].includes(String(value['kind']))||
 !['CASH','ORANGE_MONEY','WAVE','UNSPECIFIED'].includes(String(value['method']))||
 !['MANUAL','LEGACY_API','INTAKE','MIGRATION'].includes(String(value['source']))||
 typeof value['actorName']!=='string'||!value['actorName'].trim()||value['actorName'].length>511||
 !(value['actorAccountId']===null||id(value['actorAccountId']))||!text(value['reason'],500)||!text(value['reference'],120)||
 !timestamp(value['recordedAt'],true)||!(value['legacyPaidAt']===null||timestamp(value['legacyPaidAt'],false)))return false;
 const amount=amountCents(value['amount']);if(amount===null||amount<=0n)return false;
 const counter=value['kind']==='REVERSAL'||value['kind']==='REFUND';
 if(counter?(!id(value['originalEntryId'])||value['originalEntryId']===value['id']||typeof value['reason']!=='string'||!value['reason'].trim()):value['originalEntryId']!==null)return false;
 const before=value['invoiceRevisionBefore'],after=value['invoiceRevisionAfter'];
 return before===null&&after===null||value['kind']==='REFUND'&&id(before)&&id(after)&&after===before+1;
}
export function validPaymentPage(value:unknown,invoiceId:number,page:number,size:number):value is PageResponse<PaymentEntry> {
 if(!record(value)||!Array.isArray(value['content'])||value['number']!==page||value['size']!==size||
 !version(value['totalElements'])||!version(value['totalPages'])||value['totalPages']!==Math.ceil(value['totalElements']/size)||
 value['numberOfElements']!==value['content'].length||value['content'].length!==Math.max(0,Math.min(size,value['totalElements']-page*size))||
 value['empty']!==(value['content'].length===0)||value['first']!==(page===0)||value['last']!==(page+1>=value['totalPages']))return false;
 let last=0;for(const entry of value['content']){if(!validPaymentEntry(entry,invoiceId)||entry.id<=last)return false;last=entry.id;}return true;
}
export function validPaymentReceipt(value:unknown,attempt:PaymentAttempt):value is PaymentReceipt {
 if(!record(value)||!validPaymentEntry(value['entry'],attempt.invoiceId)||!validInvoice(value['invoice'],attempt.invoiceId))return false;
 const entry=value['entry'],bill=value['invoice'],command=JSON.parse(attempt.body) as PaymentCommand;
 const amount=amountCents(command.amount)!,paid=amountCents(command.expected.paid)!;
 return entry.kind==='PAYMENT'&&entry.source==='MANUAL'&&entry.method===command.method&&
 entry.actorAccountId===attempt.session.user.accountId&&amountCents(entry.amount)===amount&&entry.reason===null&&entry.reference===command.reference&&
 entry.invoiceRevisionBefore===null&&entry.invoiceRevisionAfter===null&&bill.invoiceNumber===attempt.invoiceNumber&&bill.assignmentId===attempt.assignmentId&&
 !bill.cancelled&&bill.revision===command.expected.revision&&bill.paymentVersion===command.expected.paymentVersion+1&&
 amountCents(bill.amountTotal)===amountCents(command.expected.total)&&amountCents(bill.amountPaid)===paid+amount&&
 amountCents(bill.amountReduction??0)===amountCents(attempt.amountReduction);
}
