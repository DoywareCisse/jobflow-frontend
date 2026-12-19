import { inject,Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { validPaymentInspection,validPaymentPage } from './payment-contract';
@Injectable({providedIn:'root'})
export class PaymentService {
 private readonly http=inject(HttpClient);
 inspect(invoiceId:number,paymentId:number){
  return this.http.get<{status:unknown;data:unknown}>('/api/invoices/'+invoiceId+'/payments/'+paymentId).pipe(map(response=>{
   if(response?.status!==true||!validPaymentInspection(response.data,invoiceId,paymentId))throw new Error('Invalid payment inspection');
   return response.data;
  }));
 }
 list(invoiceId:number,page:number,size=10){
  return this.http.get<{status:unknown;data:unknown}>('/api/invoices/'+invoiceId+'/payments',{params:{page,size}}).pipe(map(response=>{
   if(response?.status!==true||!validPaymentPage(response.data,invoiceId,page,size))throw new Error('Invalid payment journal response');
   return response.data;
  }));
 }
}
