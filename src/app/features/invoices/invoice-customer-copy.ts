import { InvoiceDetail,assignmentStatusLabel } from './invoice.models';
import { amountCents,formatCents } from '../assignments/intake-preview';
export type CustomerMessageKind='invoice'|'ready';
export const customerDate=(value:string|null)=>value?value.split('-').reverse().join('.'):'—';
export const customerMoney=(value:number)=>formatCents(amountCents(value)!)+' FCFA';
export function customerMessage(bill:InvoiceDetail,kind:CustomerMessageKind):string {
 const ready=bill.assignmentStatus==='COMPLETED'&&!bill.cancelled;
 if(kind==='ready'&&!ready)return '';
 const items=bill.lines.map(line=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:3}).format(line.quantity)+' '+(line.unit==='piece'?'Stück':line.unit)+' '+line.name+' – '+customerMoney(line.lineTotal));
 const lines=kind==='ready'
 ? ['Ihr Auftrag ist abholbereit.','Rechnung: '+bill.invoiceNumber,'Leistungen:',...items,'Gesamtbetrag: '+customerMoney(bill.amountTotal),'Bereits bezahlt: '+customerMoney(bill.amountPaid),'Noch zu zahlen: '+customerMoney(bill.balance)]
 : ['Rechnung: '+bill.invoiceNumber,'Rechnungsdatum: '+customerDate(bill.invoiceDate),'Kunde: '+[bill.customerFirstName,bill.customerLastName].filter(Boolean).join(' '),'Leistungen:',
 ...items,
 'Zwischensumme: '+customerMoney(bill.subtotal),'Zuschlag: '+customerMoney(bill.surcharge),...(bill.amountReduction?['Preisreduzierung: −'+customerMoney(bill.amountReduction)]:[]),'Gesamtbetrag: '+customerMoney(bill.amountTotal),'Bereits bezahlt: '+customerMoney(bill.amountPaid),'Noch zu zahlen: '+customerMoney(bill.balance),
 'Voraussichtlich abholbar: '+customerDate(bill.dueDate),
 'Auftragsstatus: '+assignmentStatusLabel(bill.assignmentStatus),
 'Zahlung: '+(bill.cancelled?'Rechnung storniert':bill.paid?'Bezahlt':bill.amountPaid>0?'Teilweise bezahlt':'Offen')];
 lines.push('Erstellt von: '+(bill.employeeName||'—'));
 return lines.join('\n');
}
export function customerChannelLinks(bill:InvoiceDetail,text:string) {
 const phone=bill.customerPhone&&/^\+[1-9]\d{7,14}$/.test(bill.customerPhone)?bill.customerPhone:null;
 const email=bill.customerEmail&&/^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(bill.customerEmail)?bill.customerEmail:null;
 const subject='Rechnung '+bill.invoiceNumber.replace(/[\r\n]/g,' ');
 return {
  email:email?'mailto:'+encodeURIComponent(email)+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text):null,
  whatsapp:phone?'https://wa.me/'+phone.slice(1)+'?text='+encodeURIComponent(text):null,
  sms:phone?'sms:'+phone+'?body='+encodeURIComponent(text):null
 };
}
