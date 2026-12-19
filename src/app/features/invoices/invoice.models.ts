export type AssignmentStatus = 'OPEN'|'IN_PROGRESS'|'COMPLETED'|'COLLECTED'|'CANCELLED';
export interface InvoiceLine {jobId:number;name:string;unit:string;quantity:number;unitPrice:number;lineTotal:number;}
export interface InvoiceDetail {
 dueDate:string|null;assignmentStatus:AssignmentStatus;
 id:number;invoiceNumber:string;invoiceDate:string|null;issuedAt:string|null;assignmentId:number;
 customerFirstName:string|null;customerLastName:string|null;customerPhone:string|null;customerEmail:string|null;customerAddress:string|null;
 employeeId:number|null;employeeName:string|null;priority:'NORMAL'|'EXPRESS';currency:'FCFA';
 lines:InvoiceLine[];subtotal:number;surcharge:number;amountTotal:number;amountPaid:number;balance:number;
 amountReduction?:number;paymentVersion?:number;customerId?:number|null;
 paid:boolean;paidAt:string|null;cancelled:boolean;loginAllowed:boolean;revision:number;
}

export function assignmentStatusLabel(status:AssignmentStatus):string {
 return {OPEN:'Offen',IN_PROGRESS:'In Bearbeitung',COMPLETED:'Fertig',COLLECTED:'Abgeholt',CANCELLED:'Storniert'}[status];
}
