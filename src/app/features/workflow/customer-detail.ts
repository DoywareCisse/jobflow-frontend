import { ConfirmationService, LeaveDecision } from '../../shared/ui/confirmation.service';
import { DestroyRef as ConfirmationScope, inject as injectConfirmation } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { ChangeDetectionStrategy,Component,computed,effect,inject,signal,untracked } from '@angular/core';
import { ActivatedRoute,Router,RouterLink } from '@angular/router';
import { FormControl,FormGroup,ReactiveFormsModule,Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map,switchMap,throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { ACCESS_POLICY,hasAllowedRole } from '../../core/auth/access-policy';
import { sessionMutation,sessionResource } from '../../shared/workflow/session-resource';
import { routeId } from '../../shared/workflow/contracts';
import { WorkflowApi,PhoneRequest } from './workflow-api';
@Component({selector:'app-customer-detail',imports:[ReactiveFormsModule,RouterLink],templateUrl:'./customer-detail.html',styleUrl:'./customer-detail.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class CustomerDetail {
 private readonly confirmations=injectConfirmation(ConfirmationService);
 private readonly confirmationScope=injectConfirmation(ConfirmationScope);

  readonly i18n=inject(I18nService);
 private readonly auth=inject(AuthService);private readonly route=inject(ActivatedRoute);private readonly router=inject(Router);private readonly api=inject(WorkflowApi);
 statusLabel(status:PhoneRequest['status']){return {PENDING:'Offen',APPROVED:'Freigegeben',REJECTED:'Abgelehnt'}[status];}
 date(value:string){return value.slice(0,10).split('-').reverse().join('.');}
 readonly self=signal(false);readonly id=signal('');readonly phonePage=signal(0);readonly phone=new FormControl('',{nonNullable:true});readonly error=signal('');
 readonly allowed=computed(()=>this.auth.isAuthenticated()&&(this.self()?this.auth.role()==='CUSTOMER':hasAllowedRole(this.auth.role(),ACCESS_POLICY.customers)));
 readonly canWrite=computed(()=>this.allowed()&&(this.self()||hasAllowedRole(this.auth.role(),ACCESS_POLICY.customerManagement)));
 readonly canDecide=computed(()=>this.canWrite()&&!this.self()&&(this.auth.role()==='ADMIN'||this.auth.permissions().includes('CUSTOMER_PHONE_CHANGE')));
 readonly canArchive=computed(()=>this.allowed()&&!this.self()&&this.auth.role()==='ADMIN');
 readonly key=computed(()=>this.self()?'me':this.id());
 private target(){const id=this.key();if(id==='me')return 'me' as const;const parsed=routeId(id);if(!parsed)throw Error('Invalid customer ID');return parsed;}
 readonly profile=sessionResource(this.allowed,this.key,()=>this.api.customer(this.target()).pipe(map(customer=>{if(this.self()&&customer.id!==this.auth.currentUser()?.customerId)throw Error('Customer owner mismatch');return customer;})));
 readonly requests=sessionResource(this.allowed,computed(()=>this.key()+':'+this.phonePage()),()=>this.api.phoneRequests(this.target(),this.phonePage()));
 readonly mutation=sessionMutation(this.canWrite,this.key);
 readonly form=new FormGroup({firstName:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.minLength(2),Validators.maxLength(255)]}),lastName:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.minLength(2),Validators.maxLength(255)]}),email:new FormControl('',{nonNullable:true,validators:[Validators.email,Validators.maxLength(255)]}),address:new FormControl('',{nonNullable:true,validators:Validators.maxLength(255)})});
 constructor(){this.route.data.pipe(takeUntilDestroyed()).subscribe(data=>this.self.set(data['self']===true));this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(params=>{this.id.set(params.get('id')??'');this.phonePage.set(0);this.phone.reset();});
 effect(()=>{const customer=this.profile.data();untracked(()=>{if(customer)this.form.reset({firstName:customer.firstName,lastName:customer.lastname,email:customer.email??'',address:customer.address??''});else this.form.reset();});});}
 save(){const customer=this.profile.data();if(!this.canWrite()||!customer||this.mutation.blocked())return;this.error.set('');if(this.form.invalid||this.form.controls.firstName.value.trim().length<2||this.form.controls.lastName.value.trim().length<2){this.form.markAllAsTouched();this.error.set('Profilfelder prüfen.');return;}
 const value=this.form.getRawValue(),body={firstName:value.firstName.trim(),lastName:value.lastName.trim(),email:value.email.trim().toLowerCase()||null,address:value.address.trim()||null};

this.confirmations.run(this.i18n.message('Profiländerungen speichern? Historische Rechnungsdaten bleiben erhalten.'),()=>{if(!this.canWrite()||this.mutation.blocked()||this.profile.data()!==customer)return;
 this.mutation.run(()=>this.api.updateCustomer(this.target(),this.self()?body:{...body,phone:customer.phone.replace(/^\+221/,'')}),()=>this.api.customer(this.target()),fresh=>(!this.self()||fresh.id===this.auth.currentUser()?.customerId)&&fresh.firstName===body.firstName&&fresh.lastname===body.lastName&&fresh.email===body.email&&fresh.address===body.address,()=>{this.form.markAsPristine();this.profile.refresh();});

},this.confirmationScope);
}
 private latestRequests(){return this.api.phoneRequests(this.target(),0).pipe(switchMap(page=>page.totalPages>1?this.api.phoneRequests(this.target(),page.totalPages-1):[page]));}
 requestPhone(){if(!this.canWrite()||!this.profile.data()||this.mutation.blocked())return;const phone=this.phone.value.trim();if(!/^7\d{8}$/.test(phone)){this.error.set('Lokale Telefonnummer mit neun Ziffern beginnend mit7 eingeben.');return;}

this.confirmations.run(this.i18n.message('Telefonänderung auf {phone} beantragen?',{phone}),()=>{
 this.mutation.run(()=>this.api.requestPhone(this.target(),phone),()=>this.latestRequests(),page=>page.content.some(request=>request.requestedPhone==='+221'+phone&&request.status!=='REJECTED'),()=>{this.phone.reset();this.requests.refresh();});

},this.confirmationScope);
}
 decide(request:PhoneRequest,approve:boolean){if(!this.canDecide() || this.mutation.blocked()) return;
this.confirmations.run(this.i18n.message(approve?'Telefonänderung freigeben und alte Kundensitzungen beenden?':'Telefonänderung ablehnen?'),()=>{if(!this.canDecide() || this.mutation.blocked()) return;
 const customer=this.profile.data();if(!customer||request.customerId!==customer.id||!this.requests.data()?.content.some(row=>row.id===request.id&&row.status==='PENDING'))return;
 const id=customer.id;
 this.mutation.run(()=>this.api.decidePhone(id,request.id,approve),()=>this.api.phoneRequests(id,this.phonePage()),page=>page.content.some(row=>row.id===request.id&&row.status===(approve?'APPROVED':'REJECTED')),()=>{this.requests.refresh();this.profile.refresh();});

},this.confirmationScope);
}
 archive(){const customer=this.profile.data();if(!customer || !this.canArchive() || this.mutation.blocked()) return;
this.confirmations.run(this.i18n.message('Kunde und sein Konto archivieren? Bestehende fachliche Sperren werden geprüft.'),()=>{if(!customer || !this.canArchive() || this.mutation.blocked()) return;if(this.profile.data()!==customer)return;
 this.mutation.run(()=>this.api.archive('customers',customer.id),()=>this.api.archiveState('customers',customer.id),state=>state.archived,()=>{this.form.markAsPristine();void this.router.navigate(['/archive'],{queryParams:{type:'customers'}});});

},this.confirmationScope,true);
}
 canLeave():LeaveDecision {return this.confirmations.sequence([()=>this.mutation.canLeave(message=>this.i18n.message(message)),()=>!this.canWrite()||!this.form.dirty||this.confirmations.confirm(this.i18n.message('Nicht gespeicherte Profiländerungen verwerfen?'))]);}
}
