import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { PageResponse } from '../../shared/models/page-response';
import { AssignmentStatus, InvoiceDetail } from './invoice.models';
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
 if(!record(v)||!date(v['dueDate'])||!['OPEN','IN_PROGRESS','COMPLETED','COLLECTED','CANCELLED'].includes(String(v['assignmentStatus']))||v['id']!==id||!positiveId(id)||!positiveId(v['assignmentId'])||
 typeof v['invoiceNumber']!=='string'||!v['invoiceNumber'].trim()||v['currency']!=='FCFA'||
 !['NORMAL','EXPRESS'].includes(String(v['priority']))||typeof v['paid']!=='boolean'||typeof v['cancelled']!=='boolean'||typeof v['loginAllowed']!=='boolean'||
 typeof v['revision']!=='number'||!Number.isSafeInteger(v['revision'])||v['revision']<0||
 !(v['employeeId']===null||positiveId(v['employeeId']))||!date(v['invoiceDate'])||!date(v['issuedAt'])||
 !['customerFirstName','customerLastName','customerPhone','customerEmail','customerAddress','employeeName','paidAt'].every(k=>nullableText(v[k])))return false;
 const amounts=['subtotal','surcharge','amountTotal','amountPaid','balance'].map(k=>amountCents(v[k]));
 if(amounts.some(v=>v===null))return false;
 const [subtotal,surcharge,total,paid,balance]=amounts as bigint[];
 const reduction=amountCents(v['amountReduction']===undefined?0:v['amountReduction']);
 if(reduction===null||reduction>subtotal+surcharge)return false;
 if(v['paymentVersion']!==undefined&&(typeof v['paymentVersion']!=='number'||!Number.isSafeInteger(v['paymentVersion'])||v['paymentVersion']<0))return false;
 if(subtotal+surcharge-reduction!==total||paid>total||v['paid']!==(paid>=total)||balance!==(v['cancelled']?0n:total-paid)||!Array.isArray(v['lines']))return false;
 let sum=0n;
 for(const line of v['lines']) {
 if(!record(line)||!positiveId(line['jobId'])||typeof line['name']!=='string'||!line['name'].trim()||typeof line['unit']!=='string'||!line['unit'].trim()||
 typeof line['quantity']!=='number'||!Number.isFinite(line['quantity'])||line['quantity']<=0||amountCents(line['unitPrice'])===null)return false;
 const amount=amountCents(line['lineTotal']);if(amount===null)return false;sum+=amount;
 }
 return sum===subtotal;
}
export function validInvoicePage(value:unknown,page:number,size:number):value is PageResponse<InvoiceDetail> {
 if(value===null||typeof value!=='object'||Array.isArray(value))return false;
 const p=value as Record<string,unknown>;
 if(!Array.isArray(p['content'])||p['number']!==page||p['size']!==size||
 typeof p['totalElements']!=='number'||!Number.isSafeInteger(p['totalElements'])||p['totalElements']<0||
 typeof p['totalPages']!=='number'||!Number.isSafeInteger(p['totalPages'])||p['totalPages']<0||
 p['totalPages']!==Math.ceil(p['totalElements']/size)||p['numberOfElements']!==p['content'].length||p['content'].length>size||
 p['empty']!==(p['content'].length===0)||p['first']!==(page===0)||p['last']!==(page+1>=p['totalPages']))return false;
 const expected=Math.max(0,Math.min(size,p['totalElements']-page*size));
 if(p['content'].length!==expected)return false;
 const ids=new Set<number>();
 for(const row of p['content']){
 if(row===null||typeof row!=='object'||!('id' in row)||typeof row.id!=='number'||ids.has(row.id)||!validInvoice(row,row.id))return false;
 ids.add(row.id);
 }
 return true;
}

@Injectable({providedIn:'root'})
export class InvoiceService {
 private readonly http=inject(HttpClient);
 findAll(page:number,size=10,q='',payment='') {
  const params:Record<string,string|number>={page,size};if(q.trim())params['q']=q.trim();if(payment)params['payment']=payment;
  return this.http.get<{data:unknown}>('/api/invoices',{params}).pipe(map(response=>{
   if(!validInvoicePage(response?.data,page,size))throw new Error('Invalid invoice page response');
   return response.data;
  }));
 }
 revokeLogin(id:number){return this.http.post('/api/invoices/'+id+'/revoke-login',{});}
 cancel(invoice:InvoiceDetail) {return this.http.post('/api/invoices/'+invoice.id+'/cancel',{expected:{total:invoice.amountTotal,paid:invoice.amountPaid,revision:invoice.revision,paymentVersion:invoice.paymentVersion}});}
 changeAssignmentStatus(id:number,status:AssignmentStatus) {
  return this.http.patch<{data:unknown}>('/api/assignments/'+id+'/status',{status}).pipe(map(response=>{
   const data=response?.data;
   if(!record(data)||data['id']!==id||data['status']!==status)throw new Error('Invalid status acknowledgement');
   return data;
  }));
 }
 findById(id:number) {
  return this.http.get<{data:unknown}>('/api/invoices/'+id).pipe(map(response=>{
   if(!validInvoice(response?.data,id))throw new Error('Invalid invoice response');
   return response.data;
  }));
 }
}
