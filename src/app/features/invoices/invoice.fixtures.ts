import { InvoiceDetail } from './invoice.models';
export function invoiceFixture(id=801):InvoiceDetail {
 return {id,invoiceNumber:'INV-SYNTHETIC-DETAIL',invoiceDate:'2026-12-13',issuedAt:'2026-12-13',assignmentId:701,
 customerFirstName:'Test',customerLastName:'Kunde',customerPhone:'+221709123456',customerEmail:null,customerAddress:null,
 employeeId:99,employeeName:'Other Employee',priority:'NORMAL',currency:'FCFA',revision:2,loginAllowed:true,
 lines:[{jobId:12,name:'Hemd',unit:'piece',quantity:2,unitPrice:500,lineTotal:1000}],subtotal:1000,surcharge:0,amountTotal:1000,
 amountPaid:0,balance:1000,paid:false,paidAt:null,cancelled:false};
}
