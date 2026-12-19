import { I18nService } from '../../core/i18n/i18n.service';
import { ChangeDetectionStrategy,Component,computed,inject,signal } from '@angular/core';
import { ActivatedRoute,RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map,throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { InvoiceService } from '../invoices/invoice.service';
import { InvoiceDelivery } from '../invoices/invoice-delivery';
import { sessionResource } from '../../shared/workflow/session-resource';
import { routeId } from '../../shared/workflow/contracts';
import { customerMessage } from '../invoices/invoice-customer-copy';
@Component({selector:'app-customer-invoice',imports:[RouterLink,InvoiceDelivery],templateUrl:'./customer-invoice.html',styleUrl:'../../shared/workflow/workbench.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class CustomerInvoice {
 readonly i18n=inject(I18nService);
 private readonly auth=inject(AuthService);private readonly route=inject(ActivatedRoute);private readonly api=inject(InvoiceService);readonly id=signal<string>('');
 readonly allowed=computed(()=>this.auth.isAuthenticated()&&this.auth.role()==='CUSTOMER');
 readonly resource=sessionResource(this.allowed,this.id,key=>{const id=routeId(key);const owner=this.auth.currentUser()?.customerId;return id?this.api.findById(id).pipe(map(bill=>{if(bill.customerId!==owner)throw Error('Invoice owner mismatch');return bill;})):throwError(()=>Error('Invalid invoice ID'));});
 constructor(){this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(p=>this.id.set(p.get('id')??''));}
 readonly presentation=computed(()=>{const translate=this.i18n.translator(),locale=this.i18n.locale();return {translate,money:(value:number)=>new Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:2}).format(value)+' f',quantity:(value:number)=>new Intl.NumberFormat(locale,{maximumFractionDigits:3}).format(value)};});
 message=(bill:import('../invoices/invoice.models').InvoiceDetail)=>customerMessage(bill,'invoice',this.presentation());
}
