import { I18nService } from '../../core/i18n/i18n.service';
import { ChangeDetectionStrategy,Component,computed,inject,signal } from '@angular/core';
import { map } from 'rxjs';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { WorkflowApi } from '../workflow/workflow-api';
import { sessionResource } from '../../shared/workflow/session-resource';
import { assignmentStatusLabel,AssignmentStatus } from '../invoices/invoice.models';
import { amountCents } from '../assignments/intake-preview';
@Component({selector:'app-customer-portal',imports:[RouterLink],templateUrl:'./customer-portal.html',styleUrl:'./customer-portal.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class CustomerPortal {
 readonly i18n=inject(I18nService);
 private readonly auth=inject(AuthService);private readonly api=inject(WorkflowApi);readonly page=signal(0);
 readonly allowed=computed(()=>this.auth.isAuthenticated()&&this.auth.role()==='CUSTOMER');
 readonly orders=sessionResource(this.allowed,computed(()=>String(this.page())),key=>{const owner=this.auth.currentUser()?.customerId;return this.api.orders(Number(key)).pipe(map(page=>{if(page.content.some(order=>order.customerId!==owner))throw Error('Order owner mismatch');return page;}));});
 refresh(){if(this.allowed()&&!this.orders.loading())this.orders.refresh();}
 move(step:number){const result=this.orders.data();if(this.allowed()&&!this.orders.loading()&&result&&Number.isInteger(step)&&result.number+step>=0&&result.number+step<result.totalPages)this.page.set(result.number+step);}
 label(value:string){return this.i18n.message(value==='COMPLETED'?'Abholbereit':assignmentStatusLabel(value as AssignmentStatus));}date(value:string|null){return value?value.split('-').reverse().join('.'):'—';}money(value:number){return this.i18n.money(amountCents(value)!);}
}
