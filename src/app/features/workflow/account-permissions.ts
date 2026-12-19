import { ConfirmationService, LeaveDecision } from '../../shared/ui/confirmation.service';
import { DestroyRef as ConfirmationScope, inject as injectConfirmation } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { ChangeDetectionStrategy,Component,computed,inject,signal } from '@angular/core';
import { ActivatedRoute,Router,RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { routeId } from '../../shared/workflow/contracts';
import { sessionResource,sessionMutation } from '../../shared/workflow/session-resource';
import { WorkflowApi } from './workflow-api';
@Component({selector:'app-account-permissions',imports:[RouterLink],changeDetection:ChangeDetectionStrategy.OnPush,templateUrl:'./account-permissions.html',styleUrl:'./account-permissions.scss'})
export class AccountPermissions {
 private readonly confirmations=injectConfirmation(ConfirmationService);
 private readonly confirmationScope=injectConfirmation(ConfirmationScope);

  readonly i18n=inject(I18nService);
 private readonly auth=inject(AuthService);private readonly api=inject(WorkflowApi);private readonly route=inject(ActivatedRoute);private readonly router=inject(Router);readonly id=signal<number|null>(null);
 readonly actionScope=signal<'permission'|'archive'|null>(null);
 roleLabel(role:string){return this.i18n.role(role);}
 readonly ownAccount=computed(()=>this.auth.currentUser()?.accountId);
 readonly allowed=computed(()=>this.auth.isAuthenticated()&&this.auth.role()==='ADMIN');readonly key=computed(()=>String(this.id()));
 readonly resource=sessionResource(this.allowed,this.key,()=>this.id()?this.api.account(this.id()!):throwError(()=>Error('Invalid account ID')));readonly mutation=sessionMutation(this.allowed,this.key);
 constructor(){this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(p=>{this.id.set(routeId(p.get('id')));this.actionScope.set(null);});}
 toggle(){const account=this.resource.data();if(!this.allowed()||!account||this.mutation.blocked())return;const target=!account.customerPhoneChangeAllowed;if(target&&account.role==='EMPLOYEE')return;
this.confirmations.run(this.i18n.message(target?'Telefonfreigabe-Berechtigung für Konto {id} erteilen?':'Telefonfreigabe-Berechtigung für Konto {id} entziehen?',{id:account.id}),()=>{if(!this.allowed()||this.mutation.blocked()||this.resource.data()!==account)return;
 this.actionScope.set('permission');this.mutation.run(()=>this.api.permission(account.id,target),()=>this.api.account(account.id),fresh=>fresh.customerPhoneChangeAllowed===target,()=>this.resource.refresh());
},this.confirmationScope);
}
 archive(){const account=this.resource.data();if(!this.allowed() || !account || account.id === this.ownAccount() || this.mutation.blocked()) return;
this.confirmations.run(this.i18n.message('Konto {id} archivieren und seine Sitzungen beenden? Der Mitarbeiter wird dadurch nicht archiviert.',{id:account.id}),()=>{if(!this.allowed() || !account || account.id === this.ownAccount() || this.mutation.blocked()) return;if(this.resource.data()!==account)return;this.actionScope.set('archive');this.mutation.run(()=>this.api.archive('accounts',account.id),()=>this.api.archiveState('accounts',account.id),v=>v.archived,()=>{void this.router.navigate(['/archive'],{queryParams:{type:'accounts'}});});
},this.confirmationScope,true);
}
 canLeave(){return this.mutation.canLeave(message=>this.i18n.message(message));}
}
