import { I18nService } from '../../core/i18n/i18n.service';
import { ChangeDetectionStrategy,Component,computed,inject,signal } from '@angular/core';
import { ReactiveFormsModule,FormControl } from '@angular/forms';
import { ActivatedRoute,Router,RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/auth/auth.service';
import { ACCESS_POLICY,hasAllowedRole } from '../../core/auth/access-policy';
import { sessionResource } from '../../shared/workflow/session-resource';
import { WorkflowApi } from './workflow-api';
import { pageNumber } from '../invoices/invoice-page';
import { assignmentStatusLabel,AssignmentStatus } from '../invoices/invoice.models';
@Component({selector:'app-order-list',imports:[ReactiveFormsModule,RouterLink],templateUrl:'./order-list.html',styleUrl:'./order-list.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class OrderList {
 readonly i18n=inject(I18nService);
 private readonly auth=inject(AuthService);private readonly api=inject(WorkflowApi);private readonly route=inject(ActivatedRoute);private readonly router=inject(Router);
 readonly allowed=computed(()=>this.auth.isAuthenticated()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.workflowRead));
 readonly canManage=computed(()=>hasAllowedRole(this.auth.role(),ACCESS_POLICY.assignmentIntake));
 readonly query=new FormControl('',{nonNullable:true});readonly status=new FormControl('',{nonNullable:true});readonly index=signal(0);readonly term=signal('');readonly filter=signal('');
 readonly statuses:AssignmentStatus[]=['OPEN','IN_PROGRESS','COMPLETED','COLLECTED','CANCELLED'];
 readonly key=computed(()=>JSON.stringify([this.index(),this.term(),this.filter()]));
 readonly resource=sessionResource(this.allowed,this.key,key=>{const [page,q,status]=JSON.parse(key);return this.api.orders(page,q,status);});
 constructor(){this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(p=>{this.index.set(pageNumber(p.get('page'))??0);this.term.set((p.get('q')??'').slice(0,100));this.filter.set(this.statuses.includes(p.get('status') as AssignmentStatus)?p.get('status')!:'');this.query.setValue(this.term());this.status.setValue(this.filter());});}
 search(){if(this.allowed())void this.router.navigate([],{relativeTo:this.route,queryParams:{q:this.query.value.trim()||null,status:this.status.value||null,page:null}});}
 move(step:number){const page=this.resource.data();if(this.allowed()&&page&&page.number+step>=0&&page.number+step<page.totalPages)void this.router.navigate([],{relativeTo:this.route,queryParams:{page:page.number+step||null},queryParamsHandling:'merge'});}
 label(status:string){return this.i18n.message(assignmentStatusLabel(status as AssignmentStatus));}date(value:string|null){return value?value.split('-').reverse().join('.'):'—';}
}
