import { I18nService } from '../../core/i18n/i18n.service';
import { LanguagePicker } from '../../core/i18n/language-picker';
import { AppIcon } from '../../shared/ui/app-icon';
import { ChangeDetectionStrategy,Component,DestroyRef,inject,signal } from '@angular/core';
import { FormControl,FormGroup,ReactiveFormsModule,Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth/auth.service';
@Component({selector:'app-customer-login',imports:[ReactiveFormsModule,AppIcon,LanguagePicker],templateUrl:'./customer-login.html',styleUrls:['../../shared/ui/login.scss','./customer-login.scss'],changeDetection:ChangeDetectionStrategy.OnPush})
export class CustomerLogin {
 readonly i18n=inject(I18nService);
 private readonly auth=inject(AuthService);private readonly router=inject(Router);private readonly destroy=inject(DestroyRef);
 readonly busy=signal(false);readonly error=signal('');readonly form=new FormGroup({loginPhone:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.pattern(/^7\d{8}$/)]}),invoiceNumber:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.maxLength(255)]})});
 submit(){if(this.busy()||this.auth.isAuthenticated())return;this.error.set('');if(this.form.invalid){this.form.markAllAsTouched();this.error.set('Telefonnummer und Rechnungsnummer prüfen.');return;}
 this.busy.set(true);this.auth.loginCustomer(this.form.getRawValue()).pipe(takeUntilDestroyed(this.destroy),finalize(()=>this.busy.set(false))).subscribe({next:()=>{this.form.controls.invoiceNumber.reset();void this.router.navigate(['/portal'],{replaceUrl:true});},error:(error:unknown)=>{this.form.controls.invoiceNumber.reset();this.error.set(error instanceof HttpErrorResponse && error.status===429 ? 'Zu viele Anmeldeversuche. Bitte warte.' : 'Anmeldung nicht möglich. Telefonnummer, gültige Rechnungsnummer und Verbindung prüfen.');}});}
}
