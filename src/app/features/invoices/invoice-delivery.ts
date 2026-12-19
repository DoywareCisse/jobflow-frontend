import { I18nService } from '../../core/i18n/i18n.service';
import { ChangeDetectionStrategy,Component,computed,DestroyRef,effect,inject,input,signal,untracked } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { ACCESS_POLICY,hasAllowedRole } from '../../core/auth/access-policy';
import { InvoicePdfService } from './invoice-pdf.service';
import type { ReceiptFormat } from './invoice-pdf';
import { InvoiceDetail,assignmentStatusLabel } from './invoice.models';
import { customerChannelLinks,customerDate,customerMessage,customerMoney,CustomerMessageKind } from './invoice-customer-copy';
@Component({selector:'app-invoice-delivery',host:{'[attr.lang]':'i18n.renderedLanguage()'},templateUrl:'./invoice-delivery.html',styleUrl:'./invoice-delivery.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class InvoiceDelivery {
 readonly i18n=inject(I18nService);
 readonly invoice=input.required<InvoiceDetail>();readonly customerAccess=input(false);
 private readonly pdfService=inject(InvoicePdfService);private pdfAbort:AbortController|null=null;
 readonly format=signal<ReceiptFormat>('bon80');
 private readonly pdfRaw=signal<{bill:InvoiceDetail;format:ReceiptFormat;language:string;file:File;url:string}|null>(null);
 readonly pdf=computed(()=>{const pdf=this.pdfRaw();return this.canUsePdf()&&pdf?.bill===this.invoice()&&pdf.format===this.format()&&pdf.language===this.i18n.language()?pdf:null;});
 readonly canSharePdf=computed(()=>{const pdf=this.pdf();if(!pdf||typeof navigator.canShare!=='function'||typeof navigator.share!=='function')return false;try{return navigator.canShare({files:[pdf.file]});}catch{return false;}});

 private readonly auth=inject(AuthService);private readonly destroyRef=inject(DestroyRef);
 private readonly owner=this.auth.currentUser();private readonly version=this.auth.getSessionVersion();private readonly destroyed=signal(false);
 readonly usable=computed(()=>!this.destroyed()&&this.auth.isAuthenticated()&&this.auth.currentUser()===this.owner&&this.auth.getSessionVersion()===this.version&&(hasAllowedRole(this.auth.role(),ACCESS_POLICY.workflowRead)||this.customerAccess()&&this.auth.role()==='CUSTOMER'));
 readonly canUsePdf=computed(()=>this.usable()&&(hasAllowedRole(this.auth.role(),ACCESS_POLICY.invoiceDocuments)||this.customerAccess()&&this.auth.role()==='CUSTOMER'&&Number.isSafeInteger(this.invoice().customerId)&&(this.invoice().customerId??0)>0&&this.invoice().customerId===this.auth.currentUser()?.customerId));
 readonly kind=signal<CustomerMessageKind>('invoice');readonly paperFallback=signal(false);readonly busy=signal(false);readonly notice=signal<string|null>(null);
 readonly canNotify=computed(()=>this.usable()&&!this.customerAccess()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.customerNotifications)&&!this.invoice().cancelled&&this.invoice().assignmentStatus==='COMPLETED');
 readonly presentation=computed(()=>{const translate=this.i18n.translator(),locale=this.i18n.locale();return {translate,money:(value:number)=>new Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:2}).format(value)+' f',quantity:(value:number)=>new Intl.NumberFormat(locale,{maximumFractionDigits:3}).format(value)};});
 readonly text=computed(()=>this.usable()&&(this.kind()!=='ready'||this.canNotify())?customerMessage(this.invoice(),this.kind(),this.presentation()):'');
 readonly links=computed(()=>this.usable()&&this.text()?customerChannelLinks(this.invoice(),this.text(),this.presentation().translate):{email:null,whatsapp:null,sms:null});
 readonly date=customerDate;readonly money=customerMoney;readonly status=assignmentStatusLabel;
 quantity(value:number):string{return new Intl.NumberFormat(this.i18n.locale(),{maximumFractionDigits:3}).format(value);}
 constructor(){effect(()=>{const language=this.i18n.language(),allowed=this.canUsePdf();untracked(()=>{if(!allowed){this.pdfAbort?.abort();this.paperFallback.set(false);}if(this.pdfRaw()&&(!allowed||this.pdfRaw()!.language!==language))this.clearPdf();});});this.destroyRef.onDestroy(()=>{this.destroyed.set(true);this.pdfAbort?.abort();this.clearPdf();});}
 choose(kind:CustomerMessageKind):void {if(!this.usable()||this.busy()||(kind==='ready'&&!this.canNotify()))return;this.kind.set(kind);this.notice.set(null);}
 showPaper():void {if(this.canUsePdf()&&!this.busy())this.paperFallback.set(true);}
 print():void {const pdf=this.pdf();if(this.canUsePdf()&&this.paperFallback()&&!this.busy()&&pdf){try{window.open(pdf.url,'_blank','noopener,noreferrer');this.notice.set('Bitte im PDF-Programm drucken. Wenn kein neues Fenster erscheint: PDF herunterladen und öffnen. Kleinformat und tatsächliche Größe (100 %) prüfen.');}catch{this.notice.set('PDF bitte herunterladen und in deinem PDF-Programm drucken.');}}}
 changeFormat(value:string):void {if(!this.canUsePdf()||this.busy()||!['bon80','a6'].includes(value))return;this.clearPdf();this.format.set(value as ReceiptFormat);this.notice.set(null);}
 private clearPdf():void {const old=this.pdfRaw();if(old)URL.revokeObjectURL(old.url);this.pdfRaw.set(null);}
 async preparePdf():Promise<void>{
  if(!this.canUsePdf()||this.busy())return;this.busy.set(true);this.notice.set(null);const bill=this.invoice(),format=this.format(),language=this.i18n.language();
  this.pdfAbort?.abort();this.pdfAbort=new AbortController();
  try{const file=await this.pdfService.create(bill,format,this.pdfAbort.signal);if(this.canUsePdf()&&this.invoice()===bill&&this.format()===format&&this.i18n.language()===language){this.clearPdf();this.pdfRaw.set({bill,format,language,file,url:URL.createObjectURL(file)});this.notice.set('PDF bereit. Herunterladen oder als Datei über das Gerät teilen.');}}
  catch{if(this.usable()&&this.invoice()===bill)this.notice.set('PDF konnte nicht erstellt werden. Bitte erneut versuchen; Textweitergabe bleibt verfügbar.');}
  finally{if(this.usable()&&this.invoice()===bill)this.busy.set(false);}
 }
 async sharePdf():Promise<void>{
  const pdf=this.pdf();if(!pdf||!this.canUsePdf()||this.busy())return;
  if(!this.canSharePdf()){this.notice.set('PDF-Dateien können auf diesem Gerät nicht direkt geteilt werden. PDF herunterladen und in E-Mail oder Chat selbst anhängen.');return;}
  this.busy.set(true);
  try{await navigator.share({files:[pdf.file],title:this.i18n.message('Rechnung {number}',{number:this.invoice().invoiceNumber})});if(this.usable()&&this.pdf()===pdf)this.notice.set('PDF an den Teilen-Dialog übergeben; Zustellung nicht bestätigt.');}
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
  try {await navigator.share({title:this.i18n.message('Rechnung {number}',{number:bill.invoiceNumber}),text:this.text()});if(this.usable()&&this.invoice()===bill)this.notice.set('An den Teilen-Dialog übergeben. Eine Zustellung ist damit nicht bestätigt.');}
  catch(error:unknown){if(this.usable()&&this.invoice()===bill)this.notice.set(error instanceof DOMException&&error.name==='AbortError'?'Teilen abgebrochen.':'Teilen nicht möglich. Bitte einen direkten Kanal oder Text kopieren verwenden.');}
  finally {if(this.usable()&&this.invoice()===bill)this.busy.set(false);}
 }
}
