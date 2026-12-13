import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { InvoiceDetail } from './invoice.models';
import { amountCents } from '../assignments/intake-preview';
const record=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const positiveId=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0;
const nullableText=(v:unknown)=>v===null||typeof v==='string';
function date(v:unknown):boolean {
 if(v===null)return true;
 if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
 const parsed=new Date(v+'T00:00:00Z');return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===v;
}
export function validInvoice(v:unknown,id:number):v is InvoiceDetail {
 if(!record(v)||v['id']!==id||!positiveId(id)||!positiveId(v['assignmentId'])||
 typeof v['invoiceNumber']!=='string'||!v['invoiceNumber'].trim()||v['currency']!=='FCFA'||
 !['NORMAL','EXPRESS'].includes(String(v['priority']))||typeof v['paid']!=='boolean'||typeof v['cancelled']!=='boolean'||typeof v['loginAllowed']!=='boolean'||
 typeof v['revision']!=='number'||!Number.isSafeInteger(v['revision'])||v['revision']<0||
 !(v['employeeId']===null||positiveId(v['employeeId']))||!date(v['invoiceDate'])||!date(v['issuedAt'])||
 !['customerFirstName','customerLastName','customerPhone','customerEmail','customerAddress','employeeName','paidAt'].every(k=>nullableText(v[k])))return false;
 const amounts=['subtotal','surcharge','amountTotal','amountPaid','balance'].map(k=>amountCents(v[k]));
 if(amounts.some(v=>v===null))return false;
 const [subtotal,surcharge,total,paid,balance]=amounts as bigint[];
 if(subtotal+surcharge!==total||paid>total||v['paid']!==(paid>=total)||balance!==(v['cancelled']?0n:total-paid)||!Array.isArray(v['lines']))return false;
 let sum=0n;
 for(const line of v['lines']) {
 if(!record(line)||!positiveId(line['jobId'])||typeof line['name']!=='string'||!line['name'].trim()||typeof line['unit']!=='string'||!line['unit'].trim()||
 typeof line['quantity']!=='number'||!Number.isFinite(line['quantity'])||line['quantity']<=0||amountCents(line['unitPrice'])===null)return false;
 const amount=amountCents(line['lineTotal']);if(amount===null)return false;sum+=amount;
 }
 return sum===subtotal;
}
@Injectable({providedIn:'root'})
export class InvoiceService {
 private readonly http=inject(HttpClient);
 findById(id:number) {
  return this.http.get<{data:unknown}>('/api/invoices/'+id).pipe(map(response=>{
   if(!validInvoice(response?.data,id))throw new Error('Invalid invoice response');
   return response.data;
  }));
 }
}
