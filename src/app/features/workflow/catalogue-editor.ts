import { ConfirmationService, LeaveDecision } from '../../shared/ui/confirmation.service';
import { DestroyRef as ConfirmationScope, inject as injectConfirmation } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { ChangeDetectionStrategy,Component,computed,effect,inject,signal,untracked } from '@angular/core';
import { ReactiveFormsModule,FormControl,FormGroup,Validators } from '@angular/forms';
import { ActivatedRoute,Router,RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map,tap,throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { dataOf,identifier,object,routeId } from '../../shared/workflow/contracts';
import { sessionResource,sessionMutation } from '../../shared/workflow/session-resource';
import { WorkflowApi } from './workflow-api';
import { JobResponse } from '../jobs/models/job.models';
import { JOB_ILLUSTRATIONS } from '../jobs/models/job-illustrations';
import { JobIllustration } from '../jobs/components/job-illustration';
import { amountCents } from '../assignments/intake-preview';
const validJob=(v:unknown):v is JobResponse=>object(v)&&identifier(v['id'])&&typeof v['name']==='string'&&typeof v['description']==='string'&&['piece','kg'].includes(String(v['unit']))&&v['currency']==='FCFA'&&amountCents(v['unitPrice'])!==null&&typeof v['illustrationKey']==='string'&&Object.hasOwn(JOB_ILLUSTRATIONS,v['illustrationKey']);
@Component({selector:'app-catalogue-editor',imports:[RouterLink,ReactiveFormsModule,JobIllustration],changeDetection:ChangeDetectionStrategy.OnPush,styleUrl:'./catalogue-editor.scss',templateUrl:'./catalogue-editor.html'})export class CatalogueEditor {
 private readonly confirmations=injectConfirmation(ConfirmationService);
 private readonly confirmationScope=injectConfirmation(ConfirmationScope);

 readonly i18n=inject(I18nService);
 private readonly auth=inject(AuthService);private readonly http=inject(HttpClient);private readonly api=inject(WorkflowApi);private readonly route=inject(ActivatedRoute);private readonly router=inject(Router);
 readonly id=signal<number|null>(null);readonly create=signal(false);readonly error=signal('');readonly picture=signal('GENERAL');readonly images=Object.entries(JOB_ILLUSTRATIONS).map(([key,v])=>({key,label:v.label}));
 readonly allowed=computed(()=>this.auth.isAuthenticated()&&this.auth.role()==='ADMIN');readonly key=computed(()=>this.create()?'create':String(this.id()));
 private read(id:number){return this.http.get<unknown>('/api/jobs/'+id).pipe(map(r=>dataOf(r,(v):v is JobResponse=>validJob(v)&&v.id===id)));}
 readonly resource=sessionResource(computed(()=>this.allowed()&&!this.create()),this.key,()=>this.id()?this.read(this.id()!):throwError(()=>Error('Invalid job ID')));readonly mutation=sessionMutation(this.allowed,this.key);
 readonly form=new FormGroup({name:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.maxLength(255)]}),description:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.maxLength(255)]}),unitPrice:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.pattern(/^\d{1,10}([.,]\d{1,2})?$/)]}),unit:new FormControl('piece',{nonNullable:true}),illustrationKey:new FormControl('GENERAL',{nonNullable:true})});
 constructor(){this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(p=>{this.create.set(this.route.snapshot.data['create']===true);this.id.set(routeId(p.get('id')));});effect(()=>{const job=this.resource.data();untracked(()=>{this.form.reset(job?{name:job.name,description:job.description,unitPrice:String(job.unitPrice),unit:job.unit,illustrationKey:job.illustrationKey??'GENERAL'}:{name:'',description:'',unitPrice:'',unit:'piece',illustrationKey:'GENERAL'});this.picture.set(job?.illustrationKey??'GENERAL');});});}
 save(){if(!this.allowed()||this.mutation.blocked()||this.create()&&this.mutation.state()?.phase==='done')return;const v=this.form.getRawValue();this.error.set('');if(this.form.invalid||!v.name.trim()||!v.description.trim()||!Object.hasOwn(JOB_ILLUSTRATIONS,v.illustrationKey)||!['piece','kg'].includes(v.unit)){this.form.markAllAsTouched();this.error.set('Name, Beschreibung, Preis, Einheit und Illustration prüfen.');return;}
 const body={...v,name:v.name.trim(),description:v.description.trim(),unitPrice:Number(v.unitPrice.replace(',','.'))};const creating=this.create();let savedId=creating?null:this.id();if(!creating&&!savedId)return;
this.confirmations.run(this.i18n.message('Leistung mit {price} f je {unit} speichern?',{price:this.i18n.money(amountCents(body.unitPrice)!),unit:body.unit==='piece'?this.i18n.message('Stück'):body.unit}),()=>{
if(!this.allowed()||this.mutation.blocked()||this.create()!==creating||!creating&&this.id()!==savedId)return;
 this.mutation.run(()=>this.http.request(creating?'POST':'PUT','/api/jobs'+(creating?'':'/'+savedId),{body}).pipe(map(r=>dataOf(r,validJob)),tap(job=>{savedId=job.id;})),()=>savedId?this.read(savedId):throwError(()=>Error('Creation receipt unavailable')),job=>job.name===body.name&&job.description===body.description&&job.unitPrice===body.unitPrice&&job.unit===body.unit&&job.illustrationKey===body.illustrationKey,()=>{this.form.markAsPristine();void this.router.navigate(['/jobs']);});
},this.confirmationScope);
}
 archive(){const job=this.resource.data();if(!this.allowed() || !job || this.mutation.blocked()) return;
this.confirmations.run(this.i18n.message('Leistung „{name}“ archivieren? Gespeicherte Auftragspositionen bleiben erhalten.',{name:job.name}),()=>{if(!this.allowed() || !job || this.mutation.blocked()) return;this.mutation.run(()=>this.api.archive('jobs',job.id),()=>this.api.archiveState('jobs',job.id),v=>v.archived,()=>{this.form.markAsPristine();void this.router.navigate(['/archive'],{queryParams:{type:'jobs'}});});
},this.confirmationScope,true);
}
 canLeave():LeaveDecision {return this.confirmations.sequence([()=>!this.allowed()||this.mutation.canLeave(message=>this.i18n.message(message)),()=>!this.allowed()||!this.form.dirty||this.confirmations.confirm(this.i18n.message('Ungespeicherte Leistungsänderungen verwerfen?'))]);}
}
