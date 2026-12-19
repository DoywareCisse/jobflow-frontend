import { ConfirmationService, LeaveDecision } from '../../shared/ui/confirmation.service';
import { DestroyRef as ConfirmationScope, inject as injectConfirmation } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { JobIllustration } from '../jobs/components/job-illustration';
import { ChangeDetectionStrategy,Component,computed,effect,inject,signal,untracked } from '@angular/core';
import { ReactiveFormsModule,FormControl,FormGroup,FormArray,Validators } from '@angular/forms';
import { ActivatedRoute,Router,RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { ACCESS_POLICY,hasAllowedRole } from '../../core/auth/access-policy';
import { routeId } from '../../shared/workflow/contracts';
import { sessionResource,sessionMutation } from '../../shared/workflow/session-resource';
import { WorkflowApi } from './workflow-api';
import { JobService } from '../jobs/services/job.service';
import { assignmentStatusLabel,AssignmentStatus } from '../invoices/invoice.models';
import { amountCents } from '../assignments/intake-preview';
@Component({selector:'app-order-detail',imports:[RouterLink,ReactiveFormsModule,JobIllustration],changeDetection:ChangeDetectionStrategy.OnPush,styleUrl:'./order-detail.scss',templateUrl:'./order-detail.html'})
export class OrderDetail {
 private readonly confirmations=injectConfirmation(ConfirmationService);
 private readonly confirmationScope=injectConfirmation(ConfirmationScope);

 readonly i18n=inject(I18nService);
 private readonly auth=inject(AuthService);private readonly api=inject(WorkflowApi);private readonly jobs=inject(JobService);private readonly route=inject(ActivatedRoute);private readonly router=inject(Router);readonly id=signal<number|null>(null);readonly error=signal('');
 readonly allowed=computed(()=>this.auth.isAuthenticated()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.workflowRead));readonly manage=computed(()=>this.auth.isAuthenticated()&&hasAllowedRole(this.auth.role(),ACCESS_POLICY.assignmentManagement));readonly admin=computed(()=>this.auth.isAuthenticated()&&this.auth.role()==='ADMIN');readonly key=computed(()=>String(this.id()));
 readonly resource=sessionResource(this.allowed,this.key,()=>this.id()?this.api.order(this.id()!):throwError(()=>Error('Invalid order ID')));readonly catalogue=sessionResource(this.manage,computed(()=>'catalogue'),()=>this.jobs.findAll());readonly mutation=sessionMutation(this.manage,this.key);
 readonly editable=computed(()=>this.manage()&&['OPEN','IN_PROGRESS'].includes(this.resource.data()?.status??''));
 readonly choices=computed(()=>{const choices=new Map((this.catalogue.data()??[]).map(j=>[j.id,{id:j.id,name:j.name}]));for(const j of this.resource.data()?.jobs??[])if(!choices.has(j.jobId))choices.set(j.jobId,{id:j.jobId,name:this.i18n.message('{name} (gespeichert)',{name:j.jobName})});return [...choices.values()];});
 readonly steps=['OPEN','IN_PROGRESS','COMPLETED','COLLECTED'];
 illustration(id:number){return this.catalogue.data()?.find(job=>job.id===id)?.illustrationKey??null;}
 quantity(value:number){return new Intl.NumberFormat(this.i18n.locale(),{maximumFractionDigits:3}).format(value);}
 readonly form=new FormGroup({title:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.maxLength(255)]}),description:new FormControl('',{nonNullable:true,validators:[Validators.maxLength(2000)]}),priority:new FormControl('NORMAL',{nonNullable:true}),jobs:new FormArray<FormGroup<{jobId:FormControl<number>;quantity:FormControl<string>}>>([])});
 private line(id:number,quantity:string){return new FormGroup({jobId:new FormControl(id,{nonNullable:true,validators:[Validators.min(1)]}),quantity:new FormControl(quantity,{nonNullable:true,validators:[Validators.pattern(/^\d{1,9}([.,]\d{1,3})?$/)]})});}
 constructor(){this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(p=>this.id.set(routeId(p.get('id'))));effect(()=>{const order=this.resource.data();untracked(()=>{this.form.reset({title:order?.title??'',description:order?.description??'',priority:order?.priority??'NORMAL'});this.form.controls.jobs.clear();for(const line of order?.jobs??[])this.form.controls.jobs.push(this.line(line.jobId,String(line.quantity)));this.form.markAsPristine();});});}
 add(){if(this.editable()&&!this.mutation.blocked()){this.form.controls.jobs.push(this.line(this.choices()[0]?.id??0,'1'));this.form.markAsDirty();}}
 remove(index:number){if(this.editable()&&!this.mutation.blocked()){this.form.controls.jobs.removeAt(index);this.form.markAsDirty();}}
 save(){const order=this.resource.data();if(!order||!this.editable()||this.mutation.blocked())return;const v=this.form.getRawValue();const lines=v.jobs.map(j=>({jobId:j.jobId,quantity:Number(j.quantity.replace(',','.'))}));this.error.set('');if(this.form.invalid||!v.title.trim()||!lines.length||lines.some(j=>!this.choices().some(c=>c.id===j.jobId)||!Number.isFinite(j.quantity)||j.quantity<=0)||new Set(lines.map(j=>j.jobId)).size!==lines.length||!['NORMAL','EXPRESS'].includes(v.priority)){this.error.set('Titel, Priorität und eindeutige Leistungen mit positiver Menge prüfen.');return;}const body={title:v.title.trim(),description:v.description.trim()||null,priority:v.priority,customerId:order.customerId,acceptedByEmployeeId:order.acceptedByEmployeeId,jobs:lines,paid:false};
this.confirmations.run(this.i18n.message('Auftragskorrektur speichern und Rechnung mit den bestätigten Positionen neu berechnen?'),()=>{if(!this.editable()||this.mutation.blocked()||this.resource.data()!==order)return;
 this.mutation.run(()=>this.api.updateOrder(order.id,body),()=>this.api.order(order.id),fresh=>fresh.title===body.title&&fresh.description===body.description&&fresh.priority===body.priority&&fresh.jobs.length===lines.length&&lines.every(j=>fresh.jobs.some(k=>k.jobId===j.jobId&&k.quantity===j.quantity)),()=>{this.form.markAsPristine();this.resource.refresh();});
},this.confirmationScope);
}
 archive(){const order=this.resource.data();if(!this.admin() || !order || this.mutation.blocked()) return;
this.confirmations.run(this.i18n.message('Auftrag und Rechnung gemeinsam archivieren? Ein offener, nicht stornierter Rest verhindert die Archivierung.'),()=>{if(!this.admin() || !order || this.mutation.blocked()) return;if(this.resource.data()!==order)return;this.mutation.run(()=>this.api.archive('assignments',order.id),()=>this.api.archiveState('assignments',order.id),v=>v.archived,()=>{this.form.markAsPristine();void this.router.navigate(['/archive'],{queryParams:{type:'assignments'}});});
},this.confirmationScope,true);
}
 canLeave():LeaveDecision {return this.confirmations.sequence([()=>!this.allowed()||this.mutation.canLeave(message=>this.i18n.message(message)),()=>!this.allowed()||!this.form.dirty||this.confirmations.confirm(this.i18n.message('Ungespeicherte Auftragskorrektur verwerfen?'))]);}
 label(s:string){return this.i18n.message(assignmentStatusLabel(s as AssignmentStatus));}date(v:string|null){return v?v.split('-').reverse().join('.'):'—';}money(v:number){return this.i18n.money(amountCents(v)!);}
}
