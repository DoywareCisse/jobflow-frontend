import type { TranslationKey } from '../../../core/i18n/de';
import { I18nService } from '../../../core/i18n/i18n.service';
import { ChangeDetectionStrategy,Component,computed,inject,signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin,map } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { ACCESS_POLICY,hasAllowedRole } from '../../../core/auth/access-policy';
import { sessionResource } from '../../../shared/workflow/session-resource';
import { WorkflowApi } from '../../workflow/workflow-api';
@Component({selector:'app-dashboard',imports:[RouterLink],templateUrl:'./dashboard.html',styleUrl:'./dashboard.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class Dashboard {
 readonly i18n=inject(I18nService);
 private readonly auth=inject(AuthService);
 private readonly api=inject(WorkflowApi);
 readonly requested=signal(false);
 readonly internal=computed(()=>this.auth.isAuthenticated()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.workflowRead));
 readonly intake=computed(()=>this.auth.isAuthenticated()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.assignmentIntake));readonly customer=computed(()=>this.auth.isAuthenticated()&&this.auth.role()==='CUSTOMER');
 readonly stats=sessionResource(computed(()=>this.internal()&&this.requested()),computed(()=>'stats'),()=>forkJoin(['OPEN','IN_PROGRESS','COMPLETED','COLLECTED'].map(status=>this.api.orders(0,'',status).pipe(map(page=>({status,count:page.totalElements}))))));
 readonly statuses=['OPEN','IN_PROGRESS','COMPLETED','COLLECTED'];
 count(status:string){return this.stats.data()?.find(row=>row.status===status)?.count??null;}
 readonly labels:Record<string,TranslationKey>={OPEN:'status.OPEN',IN_PROGRESS:'status.IN_PROGRESS',COMPLETED:'status.COMPLETED',COLLECTED:'status.COLLECTED'};
 load(){if(this.internal()&&!this.stats.loading()){if(this.requested())this.stats.refresh();else this.requested.set(true);}}
}
