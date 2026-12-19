import { InvoiceDetail,assignmentStatusLabel } from './invoice.models';
import { amountCents,formatCents } from '../assignments/intake-preview';
export type CustomerMessageKind='invoice'|'ready';
export const customerDate=(value:string|null)=>value?value.split('-').reverse().join('.'):'—';
export const customerMoney=(value:number)=>formatCents(amountCents(value)!)+' f';
export interface ReceiptPresentation {
 translate:(source:string,parameters?:Record<string,string|number>)=>string;
 money:(value:number)=>string;
 quantity:(value:number)=>string;
}
export const germanReceiptPresentation:ReceiptPresentation={
 translate:(source,parameters={})=>source.replace(/\{(\w+)\}/g,(placeholder,name:string)=>parameters[name]===undefined?placeholder:String(parameters[name])),
 money:customerMoney,quantity:value=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:3}).format(value)
};
export function customerMessage(bill:InvoiceDetail,kind:CustomerMessageKind,presentation:ReceiptPresentation=germanReceiptPresentation):string {
 const ready=bill.assignmentStatus==='COMPLETED'&&!bill.cancelled;
 if(kind==='ready'&&!ready)return '';
 const {translate:t,money,quantity}=presentation;
 const items=bill.lines.map(line=>quantity(line.quantity)+' '+(line.unit==='piece'?t('Stück'):line.unit)+' '+line.name+' – '+money(line.lineTotal));
 const lines=kind==='ready'
 ? [t('Ihr Auftrag ist abholbereit.'),t('Rechnung: {number}',{number:bill.invoiceNumber}),t('Leistungen:'),...items,t('Gesamtbetrag: {amount}',{amount:money(bill.amountTotal)}),t('Bereits bezahlt: {amount}',{amount:money(bill.amountPaid)}),t('Noch zu zahlen: {amount}',{amount:money(bill.balance)})]
 : [t('Rechnung: {number}',{number:bill.invoiceNumber}),t('Rechnungsdatum: {date}',{date:customerDate(bill.invoiceDate)}),t('Kunde: {name}',{name:[bill.customerFirstName,bill.customerLastName].filter(Boolean).join(' ')}),t('Leistungen:'),...items,
 t('Zwischensumme: {amount}',{amount:money(bill.subtotal)}),t('Zuschlag: {amount}',{amount:money(bill.surcharge)}),...(bill.amountReduction?[t('Preisreduzierung: −{amount}',{amount:money(bill.amountReduction)})]:[]),t('Gesamtbetrag: {amount}',{amount:money(bill.amountTotal)}),t('Bereits bezahlt: {amount}',{amount:money(bill.amountPaid)}),t('Noch zu zahlen: {amount}',{amount:money(bill.balance)}),
 t('Voraussichtlich abholbar: {date}',{date:customerDate(bill.dueDate)}),t('Auftragsstatus: {status}',{status:t(assignmentStatusLabel(bill.assignmentStatus))}),t('Zahlung: {status}',{status:t(bill.cancelled?'Rechnung storniert':bill.paid?'Bezahlt':bill.amountPaid>0?'Teilweise bezahlt':'Offen')})];
 lines.push(t('Erstellt von: {name}',{name:bill.employeeName||'—'}));return lines.join('\n');
}
export function customerChannelLinks(bill:InvoiceDetail,text:string,translate:ReceiptPresentation['translate']=germanReceiptPresentation.translate) {
 const phone=bill.customerPhone&&/^\+[1-9]\d{7,14}$/.test(bill.customerPhone)?bill.customerPhone:null;
 const email=bill.customerEmail&&/^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(bill.customerEmail)?bill.customerEmail:null;
 const subject=translate('Rechnung {number}',{number:bill.invoiceNumber.replace(/[\r\n]/g,' ')});
 return {
  email:email?'mailto:'+encodeURIComponent(email)+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text):null,
  whatsapp:phone?'https://wa.me/'+phone.slice(1)+'?text='+encodeURIComponent(text):null,
  sms:phone?'sms:'+phone+'?body='+encodeURIComponent(text):null
 };
}
