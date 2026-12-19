import { Injectable,inject } from '@angular/core';
import { HttpClient,HttpParams } from '@angular/common/http';
import { map } from 'rxjs';
import { dataOf,object,identifier,pageOf } from '../../shared/workflow/contracts';
import { PageResponse } from '../../shared/models/page-response';
export interface Expense {id:number;category:string;description:string;recipient:string|null;amountDue:number;netPaid:number;balance:number;status:'OPEN'|'PARTIAL'|'PAID'|'CANCELLED';cancelled:boolean;documentDate:string;dueDate:string|null;reference:string|null;version:number;createdAt:string;actorName:string;}
export interface ExpenseEntry {id:number;expenseId:number;kind:'PAYOUT'|'REVERSAL'|'REFUND';amount:number;method:'CASH'|'ORANGE_MONEY'|'WAVE';originalEntryId:number|null;reason:string|null;reference:string|null;recordedAt:string;bookingDate:string;actorName:string;availableAmount:number;reversible:boolean;}
export interface ExpenseEvent {id:number;action:string;reason:string|null;beforeState:string|null;afterState:string;recordedAt:string;actorName:string;}
export interface ExpenseReceipt {expenseId:number;version:number;entryId:number|null;}
export interface ExpenseCategory {id:number;code:string;}
export const finiteMoney=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&Number.isSafeInteger(Math.round(v*100));
const text=(v:unknown)=>v===null||typeof v==='string';
export const validExpense=(v:unknown):v is Expense=>object(v)&&identifier(v['id'])&&typeof v['category']==='string'&&typeof v['description']==='string'&&text(v['recipient'])&&finiteMoney(v['amountDue'])&&v['amountDue']>=0&&finiteMoney(v['netPaid'])&&v['netPaid']>=0&&v['netPaid']<=v['amountDue']&&finiteMoney(v['balance'])&&v['balance']>=0&&['OPEN','PARTIAL','PAID','CANCELLED'].includes(String(v['status']))&&typeof v['cancelled']==='boolean'&&Number.isSafeInteger(v['version'])&&Number(v['version'])>=0&&typeof v['documentDate']==='string'&&text(v['dueDate'])&&text(v['reference'])&&typeof v['createdAt']==='string'&&typeof v['actorName']==='string';
export const validEntry=(v:unknown):v is ExpenseEntry=>object(v)&&identifier(v['id'])&&identifier(v['expenseId'])&&['PAYOUT','REVERSAL','REFUND'].includes(String(v['kind']))&&finiteMoney(v['amount'])&&v['amount']>0&&['CASH','ORANGE_MONEY','WAVE'].includes(String(v['method']))&&(v['originalEntryId']===null||identifier(v['originalEntryId']))&&text(v['reason'])&&text(v['reference'])&&typeof v['recordedAt']==='string'&&typeof v['bookingDate']==='string'&&typeof v['actorName']==='string'&&finiteMoney(v['availableAmount'])&&v['availableAmount']>=0&&typeof v['reversible']==='boolean';
export const validReceipt=(v:unknown):v is ExpenseReceipt=>object(v)&&identifier(v['expenseId'])&&Number.isSafeInteger(v['version'])&&Number(v['version'])>=0&&(v['entryId']===null||identifier(v['entryId']));
@Injectable({providedIn:'root'}) export class ExpenseApi {
 private readonly http=inject(HttpClient);
 categories(){return this.http.get<unknown>('/api/finance/expenses/categories').pipe(map(r=>dataOf<ExpenseCategory[]>(r,(v):v is ExpenseCategory[]=>Array.isArray(v)&&v.every(c=>object(c)&&identifier(c['id'])&&typeof c['code']==='string'))));}
 read(id:number){return this.http.get<unknown>('/api/finance/expenses/'+id).pipe(map(r=>dataOf(r,(v):v is Expense=>validExpense(v)&&v.id===id)));}
 list(page:number,q:string,status:string){const params=new HttpParams().set('page',page).set('size',20).set('q',q).set('status',status);return this.http.get<unknown>('/api/finance/expenses',{params}).pipe(map(r=>dataOf<PageResponse<Expense>>(r,(v):v is PageResponse<Expense>=>pageOf(v,page,20,validExpense))));}
 entries(id:number,page:number){return this.http.get<unknown>('/api/finance/expenses/'+id+'/payments',{params:{page,size:20}}).pipe(map(r=>dataOf<PageResponse<ExpenseEntry>>(r,(v):v is PageResponse<ExpenseEntry>=>pageOf(v,page,20,(row):row is ExpenseEntry=>validEntry(row)&&row.expenseId===id))));}
 entry(id:number,entry:number){return this.http.get<unknown>('/api/finance/expenses/'+id+'/payments/'+entry).pipe(map(r=>dataOf(r,(v):v is ExpenseEntry=>validEntry(v)&&v.expenseId===id&&v.id===entry)));}
 events(id:number,page:number){return this.http.get<unknown>('/api/finance/expenses/'+id+'/events',{params:{page,size:20}}).pipe(map(r=>dataOf<PageResponse<ExpenseEvent>>(r,(v):v is PageResponse<ExpenseEvent>=>pageOf(v,page,20,(row):row is ExpenseEvent=>object(row)&&identifier(row['id'])&&typeof row['action']==='string'&&text(row['reason'])&&text(row['beforeState'])&&typeof row['afterState']==='string'&&typeof row['recordedAt']==='string'&&typeof row['actorName']==='string'))));}
}
