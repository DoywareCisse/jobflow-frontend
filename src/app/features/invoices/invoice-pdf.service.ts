import { Injectable } from '@angular/core';
import { InvoiceDetail } from './invoice.models';
import type { ReceiptFormat } from './invoice-pdf';
@Injectable({providedIn:'root'})
export class InvoicePdfService {
 async create(bill:InvoiceDetail,format:ReceiptFormat,signal:AbortSignal):Promise<File>{
  const [pdf,regular,bold]=await Promise.all([import('./invoice-pdf'),this.font('/fonts/noto-sans/NotoSans-Regular.ttf',signal),this.font('/fonts/noto-sans/NotoSans-Bold.ttf',signal)]);
  if(signal.aborted)throw new DOMException('Aborted','AbortError');
  const bytes=await pdf.createReceiptPdf(bill,format,{regular,bold});
  if(signal.aborted)throw new DOMException('Aborted','AbortError');
  const buffer=new ArrayBuffer(bytes.length);new Uint8Array(buffer).set(bytes);
  const name=bill.invoiceNumber.replace(/[^\p{L}\p{N}_-]/gu,'_').slice(0,80)||'Beleg';
  return new File([buffer],'Rechnung_'+name+'_'+(format==='bon80'?'80mm':'A6')+'.pdf',{type:'application/pdf'});
 }
 private async font(path:string,signal:AbortSignal):Promise<Uint8Array>{const response=await fetch(path,{signal});if(!response.ok)throw new Error('Font unavailable');return new Uint8Array(await response.arrayBuffer());}
}
