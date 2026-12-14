import { ChangeDetectionStrategy,Component,computed,DestroyRef,inject,input,signal } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { ACCESS_POLICY,hasAllowedRole } from '../../core/auth/access-policy';
import { InvoicePdfService } from './invoice-pdf.service';
import type { ReceiptFormat } from './invoice-pdf';
import { InvoiceDetail,assignmentStatusLabel } from './invoice.models';
import { customerChannelLinks,customerDate,customerMessage,customerMoney,CustomerMessageKind } from './invoice-customer-copy';
@Component({selector:'app-invoice-delivery',templateUrl:'./invoice-delivery.html',styleUrl:'./invoice-delivery.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class InvoiceDelivery {
 readonly invoice=input.required<InvoiceDetail>();
 private readonly pdfService=inject(InvoicePdfService);private pdfAbort:AbortController|null=null;
 readonly format=signal<ReceiptFormat>('bon80');
 private readonly pdfRaw=signal<{bill:InvoiceDetail;format:ReceiptFormat;file:File;url:string}|null>(null);
 readonly pdf=computed(()=>{const pdf=this.pdfRaw();return this.usable()&&pdf?.bill===this.invoice()&&pdf.format===this.format()?pdf:null;});
 readonly canSharePdf=computed(()=>{const pdf=this.pdf();if(!pdf||typeof navigator.canShare!=='function'||typeof navigator.share!=='function')return false;try{return navigator.canShare({files:[pdf.file]});}catch{return false;}});

 private readonly auth=inject(AuthService);private readonly destroyRef=inject(DestroyRef);
 private readonly owner=this.auth.currentUser();private readonly version=this.auth.getSessionVersion();private readonly destroyed=signal(false);
 readonly usable=computed(()=>!this.destroyed()&&this.auth.isAuthenticated()&&this.auth.currentUser()===this.owner&&this.auth.getSessionVersion()===this.version&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.invoices));
 readonly kind=signal<CustomerMessageKind>('invoice');readonly paperFallback=signal(false);readonly busy=signal(false);readonly notice=signal<string|null>(null);
 readonly canNotify=computed(()=>this.usable()&&!this.invoice().cancelled&&this.invoice().assignmentStatus==='COMPLETED');
 readonly text=computed(()=>this.usable()?customerMessage(this.invoice(),this.kind()):'');
 readonly links=computed(()=>this.usable()&&this.text()?customerChannelLinks(this.invoice(),this.text()):{email:null,whatsapp:null,sms:null});
 readonly date=customerDate;readonly money=customerMoney;readonly status=assignmentStatusLabel;
 quantity(value:number):string{return new Intl.NumberFormat('de-DE',{maximumFractionDigits:3}).format(value);}
 constructor(){this.destroyRef.onDestroy(()=>{this.destroyed.set(true);this.pdfAbort?.abort();this.clearPdf();});}
 choose(kind:CustomerMessageKind):void {if(!this.usable()||this.busy()||(kind==='ready'&&!this.canNotify()))return;this.kind.set(kind);this.notice.set(null);}
 showPaper():void {if(this.usable()&&!this.busy())this.paperFallback.set(true);}
 print():void {const pdf=this.pdf();if(this.usable()&&this.paperFallback()&&!this.busy()&&pdf){try{window.open(pdf.url,'_blank','noopener,noreferrer');this.notice.set('Bitte im PDF-Programm drucken. Wenn kein neues Fenster erscheint: PDF herunterladen und öffnen. Kleinformat und tatsächliche Größe (100 %) prüfen.');}catch{this.notice.set('PDF bitte herunterladen und in deinem PDF-Programm drucken.');}}}
 changeFormat(value:string):void {if(!this.usable()||this.busy()||!['bon80','a6'].includes(value))return;this.clearPdf();this.format.set(value as ReceiptFormat);this.notice.set(null);}
 private clearPdf():void {const old=this.pdfRaw();if(old)URL.revokeObjectURL(old.url);this.pdfRaw.set(null);}
 async preparePdf():Promise<void>{
  if(!this.usable()||this.busy())return;this.busy.set(true);this.notice.set(null);const bill=this.invoice(),format=this.format();
  this.pdfAbort?.abort();this.pdfAbort=new AbortController();
  try{const file=await this.pdfService.create(bill,format,this.pdfAbort.signal);if(this.usable()&&this.invoice()===bill&&this.format()===format){this.clearPdf();this.pdfRaw.set({bill,format,file,url:URL.createObjectURL(file)});this.notice.set('PDF bereit. Herunterladen oder als Datei über das Gerät teilen.');}}
  catch{if(this.usable()&&this.invoice()===bill)this.notice.set('PDF konnte nicht erstellt werden. Bitte erneut versuchen; Textweitergabe bleibt verfügbar.');}
  finally{if(this.usable()&&this.invoice()===bill)this.busy.set(false);}
 }
 async sharePdf():Promise<void>{
  const pdf=this.pdf();if(!pdf||!this.usable()||this.busy())return;
  if(!this.canSharePdf()){this.notice.set('PDF-Dateien können auf diesem Gerät nicht direkt geteilt werden. PDF herunterladen und in E-Mail oder Chat selbst anhängen.');return;}
  this.busy.set(true);
  try{await navigator.share({files:[pdf.file],title:'Rechnung '+this.invoice().invoiceNumber});if(this.usable()&&this.pdf()===pdf)this.notice.set('PDF an den Teilen-Dialog übergeben; Zustellung nicht bestätigt.');}
  catch(error:unknown){if(this.usable()&&this.pdf()===pdf)this.notice.set(error instanceof DOMException&&error.name==='AbortError'?'PDF-Teilen abgebrochen.':'PDF-Teilen nicht möglich. Datei herunterladen und selbst anhängen.');}
  finally{if(this.usable()&&this.pdf()===pdf)this.busy.set(false);}
 }
 async copy():Promise<void>{
  if(!this.usable()||this.busy()||!this.text())return;
  this.busy.set(true);const bill=this.invoice();
  try {if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(this.text());if(this.usable()&&this.invoice()===bill)this.notice.set('Text kopiert. In der gewünschten App einfügen und dort senden.');}
  catch {if(this.usable()&&this.invoice()===bill)this.notice.set('Kopieren nicht möglich. Den angezeigten Text bitte manuell markieren und kopieren.');}
  finally {if(this.usable()&&this.invoice()===bill)this.busy.set(false);}
 }
 async share():Promise<void>{
  if(!this.usable()||this.busy()||!this.text())return;
  if(typeof navigator.share!=='function'){this.notice.set('Geräteteilen nicht verfügbar. Text kopieren und zum Beispiel in Telegram einfügen.');return;}
  this.busy.set(true);const bill=this.invoice();
  try {await navigator.share({title:'Rechnung '+bill.invoiceNumber,text:this.text()});if(this.usable()&&this.invoice()===bill)this.notice.set('An den Teilen-Dialog übergeben. Eine Zustellung ist damit nicht bestätigt.');}
  catch(error:unknown){if(this.usable()&&this.invoice()===bill)this.notice.set(error instanceof DOMException&&error.name==='AbortError'?'Teilen abgebrochen.':'Teilen nicht möglich. Bitte einen direkten Kanal oder Text kopieren verwenden.');}
  finally {if(this.usable()&&this.invoice()===bill)this.busy.set(false);}
 }
}
