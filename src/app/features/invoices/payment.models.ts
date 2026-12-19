import { CurrentUser } from '../../core/auth/auth.models';
import { InvoiceDetail } from './invoice.models';
export type PaymentMethod = 'CASH' | 'ORANGE_MONEY' | 'WAVE';
export interface PaymentEntry {
 id:number;invoiceId:number;kind:'PAYMENT'|'REVERSAL'|'REFUND'|'OPENING_BALANCE';
 amount:number;method:PaymentMethod|'UNSPECIFIED';originalEntryId:number|null;
 reason:string|null;reference:string|null;actorAccountId:number|null;actorName:string;
 recordedAt:string;legacyPaidAt:string|null;source:'MANUAL'|'LEGACY_API'|'INTAKE'|'MIGRATION';
 invoiceRevisionBefore:number|null;invoiceRevisionAfter:number|null;
}
export type PaymentOperation='PAYMENT'|'REVERSAL'|'REFUND';
export interface PaymentInspection {payment:PaymentEntry;availableAmount:number;reversible:boolean;invoice:InvoiceDetail;}
export interface PaymentCommand {
 amount:number;method:PaymentMethod|'UNSPECIFIED';reason:string|null;reference:string|null;
 expected:{total:number;paid:number;revision:number;paymentVersion:number};
}
export interface PaymentReceipt {entry:PaymentEntry;invoice:InvoiceDetail;}
export interface PaymentSession {user:CurrentUser;version:number;}
export interface PaymentAttempt {
 session:PaymentSession;invoiceId:number;invoiceNumber:string;assignmentId:number;amountReduction:number;
 body:string;key:string;operation?:PaymentOperation;originalPaymentId?:number;cancelled?:boolean;
}
export type PaymentState = {phase:'idle'} | {
 phase:'sending'|'checking'|'uncertain'|'rejected'|'verified';attempt:PaymentAttempt;
 message:string;uncertain:boolean;receipt?:PaymentReceipt;invoice?:InvoiceDetail;outcome?:'recorded'|'rejected';
};
export const paymentMethodLabel=(method:PaymentEntry['method']):string=>({CASH:'Bargeld',ORANGE_MONEY:'Orange Money',WAVE:'Wave',UNSPECIFIED:'Nicht erfasst'}[method]);
export const paymentKindLabel=(kind:PaymentEntry['kind']):string=>({PAYMENT:'Zahlung',REVERSAL:'Fehlbuchung zurückgenommen',REFUND:'Erstattung',OPENING_BALANCE:'Bestandsübernahme'}[kind]);
