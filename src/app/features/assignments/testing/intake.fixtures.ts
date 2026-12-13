import { CurrentUser } from '../../../core/auth/auth.models';
import { TEST_JOB } from '../../jobs/testing/job.fixtures';
import { IntakeRequest, IntakeReview, StoredIntake } from '../models/intake.models';
export function reviewFixture(user: CurrentUser, version = 1): IntakeReview {
  return {session:{user,version,allowed:true},fingerprint:'synthetic-review',title:'Wäscheauftrag',description:null,
    customer:{id:null,firstName:'Test',lastName:'Kunde',phone:'+221709123456',email:null,address:null},priority:'NORMAL',paymentSelected:false,dueDate:'15.12.2026',
    lines:[{job:{...TEST_JOB},quantity:'2',unitCents:50000n,totalCents:100000n}],subtotal:100000n,surcharge:0n,total:100000n,paid:0n,balance:100000n};
}
export function storedFixture(request: IntakeRequest, unitPrice = 500): StoredIntake {
  const lines=request.jobs.map(job=>({jobId:job.jobId,name:'Hemd bügeln',quantity:job.quantity,unit:'piece' as const,unitPrice,lineTotal:unitPrice*job.quantity}));
  const subtotal=lines.reduce((sum,line)=>sum+line.lineTotal,0);const surcharge=request.priority==='EXPRESS'?subtotal/2:0;const total=subtotal+surcharge;
  return {id:701,customerId:request.customerId??81,acceptedByEmployeeId:request.acceptedByEmployeeId,title:request.title,priority:request.priority,dueDate:'2026-12-15',
    invoice:{id:801,assignmentId:701,invoiceNumber:'INV-SYNTHETIC-ACCEPTANCE',currency:'FCFA',priority:request.priority,employeeId:request.acceptedByEmployeeId,
      customerFirstName:request.newCustomer?.firstName??'Existing',customerLastName:request.newCustomer?.lastName??'Customer',customerPhone:'+221'+(request.newCustomer?.phone??'771234580'),
      amountTotal:total,subtotal,surcharge,amountPaid:request.paid?total:0,balance:request.paid?0:total,paid:request.paid||total===0,cancelled:false,lines}};
}
