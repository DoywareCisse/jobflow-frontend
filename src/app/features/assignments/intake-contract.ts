import { amountCents, quantityMillis } from './intake-preview';
import { IntakeRequest, IntakeReview, StoredIntake } from './models/intake.models';
export function buildIntakeRequest(review: IntakeReview): IntakeRequest {
  const common = {title: review.title, description: review.description, acceptedByEmployeeId: review.session.user!.employeeId!,
    priority: review.priority, paid: review.paymentSelected,
    jobs: review.lines.map(line => ({jobId: line.job.id, quantity: Number(line.quantity)}))};
  return review.customer.id === null
    ? {...common, newCustomer: {firstName: review.customer.firstName, lastName: review.customer.lastName, phone: review.customer.phone.slice(4), email: review.customer.email, address: review.customer.address}}
    : {...common, customerId: review.customer.id};
}
const record = (value: unknown): value is Record<string, any> => value !== null && typeof value === 'object' && !Array.isArray(value);
const id = (value: unknown): boolean => typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
const text = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
export function validStoredIntake(value: unknown, request: IntakeRequest): value is StoredIntake {
  if (!record(value) || !record(value['invoice'])) return false;
  const invoice = value['invoice'];
  if (!id(value['id']) || !id(value['customerId']) || !id(invoice['id']) || invoice['assignmentId'] !== value['id'] ||
      value['acceptedByEmployeeId'] !== request.acceptedByEmployeeId || invoice['employeeId'] !== request.acceptedByEmployeeId ||
      value['title'] !== request.title || value['priority'] !== request.priority || invoice['priority'] !== request.priority ||
      (request.customerId !== undefined && value['customerId'] !== request.customerId) || invoice['currency'] !== 'FCFA' ||
      !text(invoice['invoiceNumber']) || invoice['invoiceNumber'].length > 255 || invoice['cancelled'] !== false ||
      !text(invoice['customerFirstName']) || !text(invoice['customerLastName']) || !/^\+2217\d{8}$/.test(invoice['customerPhone'] ?? '') ||
      typeof value['dueDate'] !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value['dueDate'])) return false;
  const date = new Date(value['dueDate'] + 'T00:00:00Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== value['dueDate']) return false;
  if (request.newCustomer && (invoice['customerFirstName'] !== request.newCustomer.firstName || invoice['customerLastName'] !== request.newCustomer.lastName || invoice['customerPhone'] !== '+221' + request.newCustomer.phone)) return false;
  const fields = ['subtotal','surcharge','amountTotal','amountPaid','balance'] as const;
  if (fields.some(field => amountCents(invoice[field]) === null)) return false;
  const subtotal = amountCents(invoice['subtotal'])!; const surcharge = amountCents(invoice['surcharge'])!;
  const total = amountCents(invoice['amountTotal'])!; const paid = amountCents(invoice['amountPaid'])!; const balance = amountCents(invoice['balance'])!;
  if (subtotal + surcharge !== total || surcharge !== (request.priority === 'EXPRESS' ? (subtotal + 1n)/2n : 0n) || paid !== (request.paid ? total : 0n) ||
      paid + balance !== total || invoice['paid'] !== (paid >= total) || !Array.isArray(invoice['lines']) || invoice['lines'].length !== request.jobs.length) return false;
  let sum = 0n; const seen = new Set<number>();
  for (const line of invoice['lines']) {
    if (!record(line) || !id(line['jobId']) || !text(line['name']) || seen.has(line['jobId'])) return false;
    seen.add(line['jobId']); const requested = request.jobs.find(job => job.jobId === line['jobId']);
    const qty = quantityMillis(line['quantity'], line['unit']); const unit = amountCents(line['unitPrice']); const lineTotal = amountCents(line['lineTotal']);
    if (!requested || qty === null || qty !== quantityMillis(requested.quantity,'kg') || unit === null || lineTotal === null || (unit*qty+500n)/1000n !== lineTotal) return false;
    sum += lineTotal;
  }
  return sum === subtotal;
}
export function intakeKey(): string {
  const crypto = globalThis.crypto;
  if (!crypto?.getRandomValues) throw new Error('Secure randomness is unavailable');
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16)); bytes[6]=(bytes[6]&15)|64; bytes[8]=(bytes[8]&63)|128;
  const hex=Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}
