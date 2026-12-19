import { PageResponse } from '../../shared/models/page-response';
export interface MethodTotal {method:string;recordedPayments:number;reversedPayments:number;effectiveReceipts:number;refunds:number;netReceipts:number;operatingPayouts:number;expenseRefunds:number;cashBasisResult:number;}
export interface FinanceMovement {id:number;invoiceId:number;invoiceNumber:string;invoiceArchived:boolean;kind:string;method:string;amount:number;cashImpact:number;reversed:boolean;originalEntryId:number|null;recordedAt:string;bookingDate:string;actorName:string;reason:string|null;source:string;}
export interface FinanceOverview {
 summary:Omit<MethodTotal,'method'> & {range:{from:string;to:string;timezone:string;currency:string;method:string};correctionsRecorded:number;expensesIncluded:true;methods:MethodTotal[]};
 movements:PageResponse<FinanceMovement>;
 dataQuality:{openingEntries:number;openingAmount:number;unspecifiedPayments:number};generatedAt:string;
}
