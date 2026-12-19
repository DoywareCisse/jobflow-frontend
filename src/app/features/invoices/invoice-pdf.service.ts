import { AuthService } from '../../core/auth/auth.service';
import { ACCESS_POLICY,hasAllowedRole } from '../../core/auth/access-policy';
import { I18nService } from '../../core/i18n/i18n.service';
import { inject, Injectable, InjectionToken } from '@angular/core';
import { InvoiceDetail } from './invoice.models';
import type { ReceiptFormat,ReceiptFonts } from './invoice-pdf';
import type { ReceiptPresentation } from './invoice-customer-copy';
export const INVOICE_PDF_RENDERER=new InjectionToken<(bill:InvoiceDetail,format:ReceiptFormat,fonts:ReceiptFonts,presentation:ReceiptPresentation)=>Promise<Uint8Array>>('INVOICE_PDF_RENDERER',{providedIn:'root',factory:()=>async(...args)=>(await import('./invoice-pdf')).createReceiptPdf(...args)});
@Injectable({providedIn:'root'})
export class InvoicePdfService {
 private readonly i18n=inject(I18nService);
 private readonly auth=inject(AuthService);
 private readonly renderPdf=inject(INVOICE_PDF_RENDERER);
 async create(bill:InvoiceDetail,format:ReceiptFormat,signal:AbortSignal):Promise<File>{
  const user=this.auth.currentUser(),version=this.auth.getSessionVersion();
  const checkAccess=()=>{if(!user||!this.auth.isAuthenticated()||this.auth.currentUser()!==user||this.auth.getSessionVersion()!==version||!(hasAllowedRole(this.auth.role(),ACCESS_POLICY.invoiceDocuments)||this.auth.role()==='CUSTOMER'&&Number.isSafeInteger(bill.customerId)&&(bill.customerId??0)>0&&bill.customerId===user.customerId))throw new Error('Invoice document permission required');};
  checkAccess();
  const translate=this.i18n.translator(),locale=this.i18n.locale();
  const presentation={translate,money:(value:number)=>new Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:2}).format(value)+' f',quantity:(value:number)=>new Intl.NumberFormat(locale,{maximumFractionDigits:3}).format(value)};
  const [regular,bold]=await Promise.all([this.font('/fonts/noto-sans/NotoSans-Regular.ttf',signal),this.font('/fonts/noto-sans/NotoSans-Bold.ttf',signal)]);
  if(signal.aborted)throw new DOMException('Aborted','AbortError');
  checkAccess();
  const bytes=await this.renderPdf(bill,format,{regular,bold},presentation);
  if(signal.aborted)throw new DOMException('Aborted','AbortError');
  checkAccess();
  const buffer=new ArrayBuffer(bytes.length);new Uint8Array(buffer).set(bytes);
  const name=bill.invoiceNumber.replace(/[^\p{L}\p{N}_-]/gu,'_').slice(0,80)||'Beleg';
  return new File([buffer],'Rechnung_'+name+'_'+(format==='bon80'?'80mm':'A6')+'.pdf',{type:'application/pdf'});
 }
 private async font(path:string,signal:AbortSignal):Promise<Uint8Array>{const response=await fetch(path,{signal});if(!response.ok)throw new Error('Font unavailable');return new Uint8Array(await response.arrayBuffer());}
}
