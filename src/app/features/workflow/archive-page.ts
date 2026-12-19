import { ConfirmationService, LeaveDecision } from '../../shared/ui/confirmation.service';
import { DestroyRef as ConfirmationScope, inject as injectConfirmation } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { ChangeDetectionStrategy,Component,computed,effect,inject,signal,untracked } from '@angular/core';
import { ActivatedRoute,Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { hasAllowedRole,ACCESS_POLICY } from '../../core/auth/access-policy';
import { sessionMutation,sessionResource } from '../../shared/workflow/session-resource';
import { WorkflowApi,ArchiveRecord } from './workflow-api';
@Component({selector:'app-archive-page',imports:[],templateUrl:'./archive-page.html',styleUrl:'./archive-page.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class ArchivePage {
 private readonly confirmations=injectConfirmation(ConfirmationService);
 private readonly confirmationScope=injectConfirmation(ConfirmationScope);

 readonly i18n=inject(I18nService);
 private readonly auth=inject(AuthService);private readonly api=inject(WorkflowApi);private readonly route=inject(ActivatedRoute);private readonly router=inject(Router);
 readonly areaLabel=computed(()=>this.types().find(entry=>entry.key===this.type())?.label??'Datensätze');
 dateTime(value:string){return value.slice(0,10).split('-').reverse().join('.')+' '+value.slice(11,16);}
 actionLabel(action:string){return action==='ARCHIVED'?this.i18n.message('Archiviert'):action==='RESTORED'?this.i18n.message('Wiederhergestellt'):action;}
 closeHistory(){this.selected.set(null);this.historyPage.set(0);}
 reload(){if(this.allowed()&&!this.records.loading()&&!this.mutation.blocked())this.records.refresh();}
 readonly type=signal('customers');readonly page=signal(0);readonly selected=signal<ArchiveRecord|null>(null);readonly historyPage=signal(0);
 readonly admin=computed(()=>this.auth.isAuthenticated()&&this.auth.role()==='ADMIN');readonly allowed=computed(()=>this.admin()||this.auth.isAuthenticated()&&this.type()==='customers'&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.customers));
 readonly types=computed(()=>this.admin()?[{key:'customers',label:'Kunden'},{key:'employees',label:'Mitarbeiter'},{key:'accounts',label:'Konten'},{key:'jobs',label:'Leistungen'},{key:'assignments',label:'Aufträge'},{key:'invoices',label:'Rechnungen'}]:[{key:'customers',label:'Kunden'}]);
 readonly key=computed(()=>this.type()+':'+this.page());readonly records=sessionResource(this.allowed,this.key,()=>this.api.archives(this.type(),this.page()));readonly mutation=sessionMutation(this.admin,this.key);
 readonly history=sessionResource(computed(()=>this.allowed()&&!!this.selected()),computed(()=>this.type()+':'+this.selected()?.id+':'+this.historyPage()),()=>this.selected()?this.api.history(this.type(),this.selected()!.id,this.historyPage()):throwError(()=>Error('No record')));
 constructor(){this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(p=>{const type=p.get('type');this.type.set(['customers','employees','accounts','jobs','assignments','invoices'].includes(type??'')?type!:'customers');this.page.set(0);this.selected.set(null);});
 effect(()=>{this.auth.currentUser();untracked(()=>this.selected.set(null));});}
 changeType(type:string){if(this.mutation.blocked()||!this.types().some(entry=>entry.key===type))return;void this.router.navigate([],{relativeTo:this.route,queryParams:{type}});}
 select(row:ArchiveRecord){if(this.allowed()){this.selected.set(row);this.historyPage.set(0);}}
 restore(row:ArchiveRecord){if(!this.admin() || this.mutation.blocked()) return;
this.confirmations.run(this.i18n.message('„{name}“ wiederherstellen? Bei Auftrag/Rechnung wird das zusammengehörige Paar wiederhergestellt; Besitzer müssen verfügbar sein.',{name:row.label}),()=>{if(!this.admin() || this.mutation.blocked()) return;const type=this.type();
 this.mutation.run(()=>this.api.restore(type,row.id),()=>this.api.archiveState(type,row.id),state=>!state.archived,()=>{this.closeHistory();this.records.refresh();});
},this.confirmationScope);
}
 canLeave(){return this.mutation.canLeave(message=>this.i18n.message(message));}
}
