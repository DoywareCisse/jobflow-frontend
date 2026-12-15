import { describe,expect,it } from 'vitest';
import { paymentCommand,paymentInputCents,validPaymentEntry,validPaymentPage,validPaymentReceipt } from './payment-contract';
import { paymentEntry,paymentInvoice,paymentPage,paymentReceipt } from './payment.fixtures';
import { PaymentAttempt } from './payment.models';
import { TEST_CURRENT_USER } from '../../core/auth/testing/auth.fixtures';
describe('Payment contract',()=>{
 it.each(['600','600,00','600.00',' 600,00 '])('should parse %s exactly',value=>expect(paymentInputCents(value)).toBe(60000n));
 it.each(['0','-1','1.001','1e2','1.000,00','','NaN','10000000000','0,001'])('should reject invalid input %s',value=>expect(paymentInputCents(value)).toBeNull());
 it('should preserve cent precision at the amount limit',()=>expect(paymentInputCents('9999999999,99')).toBe(999999999999n));
 it.each(['CASH','ORANGE_MONEY','WAVE'])('should freeze the current expected state for %s',method=>{
  const command=paymentCommand(paymentInvoice(801,200,2),'50,25',method,' ref ');
  expect(command).toEqual({amount:50.25,method,reason:null,reference:'ref',expected:{total:1000,paid:200,revision:1,paymentVersion:2}});
 });
 it('should reject overpayment, unknown method, long reference, missing version and cancellation',()=>{
  const bill=paymentInvoice();expect(paymentCommand(bill,'1001','CASH','')).toBeNull();expect(paymentCommand(bill,'1','UNSPECIFIED','')).toBeNull();
  expect(paymentCommand(bill,'1','CASH','x'.repeat(121))).toBeNull();
  expect(paymentCommand({...bill,paymentVersion:undefined},'1','CASH','')).toBeNull();
  expect(paymentCommand({...bill,cancelled:true,balance:0},'1','CASH','')).toBeNull();
 });
 it('should accept explicit legacy balances and linked counterentries',()=>{
  const opening={...paymentEntry(),kind:'OPENING_BALANCE',source:'MIGRATION',method:'UNSPECIFIED',actorAccountId:null} as const;
  expect(validPaymentEntry(opening,801)).toBe(true);
  expect(validPaymentEntry({...paymentEntry(2),kind:'REFUND',originalEntryId:1,reason:'Reclamation',invoiceRevisionBefore:1,invoiceRevisionAfter:2},801)).toBe(true);
 });
 it.each(['invoice','amount','method','actor','timestamp','reason','reference','original','revision'] as const)('should reject malformed entry %s',field=>{
  const entry:Record<string,unknown>={...paymentEntry()};
  switch(field){case'invoice':entry['invoiceId']=802;break;case'amount':entry['amount']=0;break;case'method':entry['method']='CARD';break;
   case'actor':entry['actorName']='';break;case'timestamp':entry['recordedAt']='2026-02-31T12:00:00Z';break;case'reason':entry['kind']='REFUND';entry['originalEntryId']=2;break;
   case'reference':entry['reference']='x'.repeat(121);break;case'original':entry['originalEntryId']=1;break;case'revision':entry['invoiceRevisionBefore']=1;entry['invoiceRevisionAfter']=2;break;}
  expect(validPaymentEntry(entry,801)).toBe(false);
 });
 it('should accept empty and paged journals but reject duplicate or unrelated entries and wrong metadata',()=>{
  expect(validPaymentPage(paymentPage(),801,0,10)).toBe(true);
  expect(validPaymentPage(paymentPage([paymentEntry(11)],1,11),801,1,10)).toBe(true);
  expect(validPaymentPage(paymentPage([paymentEntry(1),paymentEntry(1)]),801,0,10)).toBe(false);
  expect(validPaymentPage(paymentPage([paymentEntry(1,802)]),801,0,10)).toBe(false);
  expect(validPaymentPage({...paymentPage([paymentEntry()]),totalPages:2},801,0,10)).toBe(false);
 });
 function attempt():PaymentAttempt{return {session:{user:{...TEST_CURRENT_USER},version:1},invoiceId:801,invoiceNumber:paymentInvoice().invoiceNumber,
  assignmentId:701,amountReduction:0,key:'key',body:JSON.stringify(paymentCommand(paymentInvoice(),'100','CASH',''))};}
 it('should validate an acknowledged payment without confusing creator and cashier',()=>{
  expect(validPaymentReceipt(paymentReceipt(),attempt())).toBe(true);expect(paymentReceipt().invoice.employeeId).not.toBe(TEST_CURRENT_USER.employeeId);
 });
 it.each(['actor','amount','method','kind','source','invoice','version','revision','paid','total','reference','status'] as const)('should reject mismatched receipt %s',field=>{
  const result=paymentReceipt();switch(field){case'actor':result.entry.actorAccountId=88;break;case'amount':result.entry.amount=99;break;case'method':result.entry.method='WAVE';break;
   case'kind':result.entry.kind='OPENING_BALANCE';break;case'source':result.entry.source='INTAKE';break;case'invoice':result.invoice.id=802;break;
   case'version':result.invoice.paymentVersion=0;break;case'revision':result.invoice.revision=2;break;case'paid':result.invoice.amountPaid=90;result.invoice.balance=910;break;
   case'total':result.invoice.subtotal=900;result.invoice.lines[0]={...result.invoice.lines[0],lineTotal:900};result.invoice.amountTotal=900;result.invoice.balance=800;break;
   case'reference':result.entry.reference='unexpected';break;case'status':result.invoice.cancelled=true;result.invoice.balance=0;break;}
  expect(validPaymentReceipt(result,attempt())).toBe(false);
 });
});
