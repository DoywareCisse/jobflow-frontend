import { inject,Injectable } from '@angular/core';
import { HttpClient,HttpParams } from '@angular/common/http';
import { map } from 'rxjs';
import { dataOf,identifier,nullableText,object,pageOf } from '../../shared/workflow/contracts';
import { InvoiceDetail } from '../invoices/invoice.models';
import { validInvoice } from '../invoices/invoice.service';
import { amountCents } from '../assignments/intake-preview';
import { CustomerResponse } from '../customers/models/customer.models';
export interface OrderLine {id:number;jobId:number;jobName:string;quantity:number;unitPrice:number;unit:string;lineTotal:number;}
export interface Order {id:number;title:string;description:string|null;priority:'NORMAL'|'EXPRESS';status:string;createdAt:string;dueDate:string|null;customerId:number;acceptedByEmployeeId:number;jobs:OrderLine[];invoice:InvoiceDetail;}
export const validCustomer=(v:unknown):v is CustomerResponse=>object(v)&&identifier(v['id'])&&typeof v['firstName']==='string'&&typeof v['lastname']==='string'&&typeof v['phone']==='string'&&['email','address'].every(k=>nullableText(v[k]));
export const validOrder=(v:unknown):v is Order=>object(v)&&identifier(v['id'])&&typeof v['title']==='string'&&nullableText(v['description'])&&
 ['NORMAL','EXPRESS'].includes(String(v['priority']))&&['OPEN','IN_PROGRESS','COMPLETED','COLLECTED','CANCELLED'].includes(String(v['status']))&&
 typeof v['createdAt']==='string'&&nullableText(v['dueDate'])&&identifier(v['customerId'])&&identifier(v['acceptedByEmployeeId'])&&
 validInvoice(v['invoice'],object(v['invoice'])?Number(v['invoice']['id']):NaN)&&v['invoice'].assignmentId===v['id']&&
 Array.isArray(v['jobs'])&&v['jobs'].length>0&&v['jobs'].every(j=>object(j)&&identifier(j['id'])&&identifier(j['jobId'])&&typeof j['jobName']==='string'&&typeof j['quantity']==='number'&&j['quantity']>0&&amountCents(j['unitPrice'])!==null&&amountCents(j['lineTotal'])!==null&&['piece','kg'].includes(String(j['unit'])));
export interface PhoneRequest {id:number;customerId:number;oldPhone:string;requestedPhone:string;requestedBy:string;requestedAt:string;status:'PENDING'|'APPROVED'|'REJECTED';decidedBy:string|null;decidedAt:string|null;}
export const validPhone=(v:unknown):v is PhoneRequest=>object(v)&&identifier(v['id'])&&identifier(v['customerId'])&&['oldPhone','requestedPhone','requestedBy','requestedAt'].every(k=>typeof v[k]==='string')&&['PENDING','APPROVED','REJECTED'].includes(String(v['status']))&&nullableText(v['decidedBy'])&&nullableText(v['decidedAt']);
export interface ArchiveRecord {id:number;archivedAt:string;archivedBy:string;label:string;}
export const validArchive=(v:unknown):v is ArchiveRecord=>object(v)&&identifier(v['id'])&&['archivedAt','archivedBy','label'].every(k=>typeof v[k]==='string');
export interface ArchiveEvent {id:number;action:string;actor:string;occurredAt:string;}
const validEvent=(v:unknown):v is ArchiveEvent=>object(v)&&identifier(v['id'])&&['action','actor','occurredAt'].every(k=>typeof v[k]==='string');
@Injectable({providedIn:'root'})
export class WorkflowApi {
 private readonly http=inject(HttpClient);
 orders(page=0,q='',status='') {let params=new HttpParams().set('page',page).set('size',10);if(q.trim())params=params.set('q',q.trim());if(status)params=params.set('status',status);
  return this.http.get<unknown>('/api/assignments',{params}).pipe(map(r=>dataOf(r,(v):v is import('../../shared/models/page-response').PageResponse<Order>=>pageOf(v,page,10,validOrder))));}
 order(id:number){return this.http.get<unknown>('/api/assignments/'+id).pipe(map(r=>dataOf(r,(v):v is Order=>validOrder(v)&&v.id===id)));}
 updateOrder(id:number,body:unknown){return this.http.put<unknown>('/api/assignments/'+id,body).pipe(map(r=>dataOf(r,(v):v is Order=>validOrder(v)&&v.id===id)));}
 customers(page=0,q=''){let params=new HttpParams().set('page',page).set('size',10);if(q.trim())params=params.set('q',q.trim());
  return this.http.get<unknown>(q.trim()?'/api/customers/search':'/api/customers',{params}).pipe(map(r=>dataOf(r,(v):v is import('../../shared/models/page-response').PageResponse<CustomerResponse>=>pageOf(v,page,10,validCustomer))));}
 customer(id:number|'me'){return this.http.get<unknown>('/api/customers/'+id).pipe(map(r=>dataOf(r,(v):v is CustomerResponse=>validCustomer(v)&&(id==='me'||v.id===id))));}
 updateCustomer(id:number|'me',body:unknown){return this.http.put<unknown>('/api/customers/'+id,body).pipe(map(r=>dataOf(r,validCustomer)));}
 phoneRequests(id:number|'me',page=0){return this.http.get<unknown>('/api/customers/'+id+'/phone-requests',{params:{page,size:10}}).pipe(map(r=>dataOf(r,(v):v is import('../../shared/models/page-response').PageResponse<PhoneRequest>=>pageOf(v,page,10,validPhone)&&(id==='me'||v.content.every(row=>row.customerId===id)))));}
 requestPhone(id:number|'me',phone:string){return this.http.post<unknown>('/api/customers/'+id+'/phone-requests',{phone}).pipe(map(r=>dataOf(r,validPhone)));}
 decidePhone(id:number,requestId:number,approve:boolean){return this.http.post<unknown>('/api/customers/'+id+'/phone-requests/'+requestId+(approve?'/approve':'/reject'),{}).pipe(map(r=>dataOf(r,validPhone)));}
 archiveState(type:string,id:number){return this.http.get<unknown>('/api/archive/'+type+'/'+id+'/state').pipe(map(v=>{if(!object(v)||v['id']!==id||typeof v['archived']!=='boolean')throw Error('Invalid archive state');return v as {id:number;archived:boolean};}));}
 account(id:number){return this.http.get<unknown>('/api/accounts/employees/'+id).pipe(map(r=>dataOf(r,(v):v is {id:number;loginPhone:string;role:string;customerPhoneChangeAllowed:boolean}=>object(v)&&v['id']===id&&typeof v['loginPhone']==='string'&&typeof v['role']==='string'&&typeof v['customerPhoneChangeAllowed']==='boolean')));}
 archive(type:string,id:number){return this.http.delete('/api/archive/'+type+'/'+id);}
 archives(type:string,page=0){return this.http.get<unknown>('/api/archive/'+type,{params:{page,size:10}}).pipe(map(v=>{if(!pageOf(v,page,10,validArchive))throw Error('Invalid archive page');return v;}));}
 restore(type:string,id:number){return this.http.post('/api/archive/'+type+'/'+id+'/restore',{});}
 history(type:string,id:number,page=0){return this.http.get<unknown>('/api/archive/'+type+'/'+id+'/history',{params:{page,size:10}}).pipe(map(v=>{if(!pageOf(v,page,10,validEvent))throw Error('Invalid history');return v;}));}
 permission(id:number,allowed:boolean){return this.http.put('/api/accounts/'+id+'/customer-phone-change-permission',{allowed});}
}
