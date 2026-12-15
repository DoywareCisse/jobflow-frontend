import { InvoiceDetail } from './invoice.models';
import { invoiceFixture } from './invoice.fixtures';
import { PaymentEntry,PaymentMethod,PaymentReceipt } from './payment.models';
export function paymentInvoice(id=801,paid=0,paymentVersion=0):InvoiceDetail {
 return {...invoiceFixture(id),revision:1,paymentVersion,amountReduction:0,amountPaid:paid,balance:1000-paid,paid:paid>=1000,
  paidAt:paid>=1000?'2026-12-15T00:10:00':null};
}
export function paymentEntry(id=1,invoiceId=801):PaymentEntry {
 return {id,invoiceId,kind:'PAYMENT',amount:100,method:'CASH',originalEntryId:null,reason:null,reference:null,
  actorAccountId:1,actorName:'Test Cashier',recordedAt:'2026-12-15T00:10:00.123456Z',legacyPaidAt:null,source:'MANUAL',
  invoiceRevisionBefore:null,invoiceRevisionAfter:null};
}
export function paymentReceipt(bill=paymentInvoice(),amount=100,method:PaymentMethod='CASH',reference:string|null=null):PaymentReceipt {
 const paid=bill.amountPaid+amount;
 return {entry:{...paymentEntry(1,bill.id),amount,method,reference},invoice:{...bill,amountPaid:paid,balance:bill.amountTotal-paid,
  paid:paid>=bill.amountTotal,paidAt:paid>=bill.amountTotal?'2026-12-15T00:10:00':null,paymentVersion:(bill.paymentVersion??0)+1}};
}
export function paymentPage(entries:PaymentEntry[]=[],page=0,total=entries.length){
 return {content:entries,number:page,size:10,totalElements:total,totalPages:Math.ceil(total/10),numberOfElements:entries.length,
  first:page===0,last:page+1>=Math.ceil(total/10),empty:entries.length===0};
}
