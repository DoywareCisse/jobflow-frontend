import { InvoiceDetail } from './invoice.models';
export function invoiceFixture(id=801):InvoiceDetail {
 return {id,dueDate:'2026-12-17',assignmentStatus:'OPEN',invoiceNumber:'INV-SYNTHETIC-DETAIL',invoiceDate:'2026-12-13',issuedAt:'2026-12-13',assignmentId:701,
 customerFirstName:'Test',customerLastName:'Kunde',customerPhone:'+221709123456',customerEmail:null,customerAddress:null,
 employeeId:99,employeeName:'Other Employee',priority:'NORMAL',currency:'FCFA',revision:2,loginAllowed:true,
 lines:[{jobId:12,name:'Hemd',unit:'piece',quantity:2,unitPrice:500,lineTotal:1000}],subtotal:1000,surcharge:0,amountTotal:1000,
 amountPaid:0,balance:1000,paid:false,paidAt:null,cancelled:false};
}

export function invoicePageFixture(page=0,total=12) {
 const content=Array.from({length:Math.max(0,Math.min(10,total-page*10))},(_,index)=>({...invoiceFixture(801+page*10+index),invoiceNumber:'INV-TEST-'+(page*10+index+1)}));
 return {content,number:page,size:10,totalElements:total,totalPages:Math.ceil(total/10),numberOfElements:content.length,first:page===0,last:page+1>=Math.ceil(total/10),empty:content.length===0};
}
