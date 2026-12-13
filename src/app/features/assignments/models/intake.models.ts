import { CurrentUser } from '../../../core/auth/auth.models';
import { IntakePriority, PreviewLine } from '../intake-preview';
export interface IntakeSession {user: CurrentUser | null; version: number; allowed: boolean;}
export interface IntakeReview {
  session: IntakeSession; fingerprint: string; title: string; description: string | null;
  customer: {firstName: string; lastName: string; phone: string; email: string | null; address: string | null; id: number | null};
  priority: IntakePriority; paymentSelected: boolean; dueDate: string;
  lines: PreviewLine[]; subtotal: bigint; surcharge: bigint; total: bigint; paid: bigint; balance: bigint;
}
interface OrderFields {title: string; description: string | null; acceptedByEmployeeId: number; priority: IntakePriority; paid: boolean; jobs: {jobId: number; quantity: number}[];}
export type IntakeRequest = OrderFields & ({customerId: number; newCustomer?: never} | {customerId?: never; newCustomer: {firstName: string; lastName: string; phone: string; email: string | null; address: string | null}});
export interface StoredInvoiceLine {jobId: number; name: string; unit: 'piece' | 'kg'; quantity: number; unitPrice: number; lineTotal: number;}
export interface StoredIntake {
  id: number; customerId: number; acceptedByEmployeeId: number; title: string; priority: IntakePriority; dueDate: string;
  invoice: {id: number; assignmentId: number; invoiceNumber: string; currency: 'FCFA'; priority: IntakePriority; employeeId: number;
    customerFirstName: string; customerLastName: string; customerPhone: string;
    amountTotal: number; subtotal: number; surcharge: number; amountPaid: number; balance: number; paid: boolean; cancelled: boolean; lines: StoredInvoiceLine[];};
}
export interface IntakeAttempt {session: IntakeSession; key: string; body: string; request: IntakeRequest; review: IntakeReview; uncertain: boolean;}
export type IntakeSubmissionState = {phase: 'idle'} | {phase: 'sending'; attempt: IntakeAttempt}
  | {phase: 'uncertain' | 'rejected'; attempt: IntakeAttempt; message: string}
  | {phase: 'success'; attempt: IntakeAttempt; result: StoredIntake};
