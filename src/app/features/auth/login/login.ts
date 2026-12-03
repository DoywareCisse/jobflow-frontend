
import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { AuthService } from '../../../core/auth/auth.service';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {

  private readonly authService = inject(AuthService);
  readonly loading = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  private readonly router = inject(Router);

  loginForm = new FormGroup({

    loginPhone: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(/^7\d{8}$/)
      ]
    }),

    password: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(8)
      ]
    })

  });

  onSubmit(): void {

  if (this.loading()) {
    return;
  }

  this.errorMessage.set('');
  this.successMessage.set('');

  if (this.loginForm.invalid) {
    this.loginForm.markAllAsTouched();
    return;
  }

  const request = this.loginForm.getRawValue();

  this.loading.set(true);

  this.authService.login(request)
    .pipe(
      finalize(() => this.loading.set(false))
    )
    .subscribe({

      next: () => {

          this.successMessage.set('Anmeldung erfolgreich.');

          this.loginForm.controls.password.reset();

          void this.router.navigate(['/dashboard'], {
            replaceUrl: true
          });

},

      error: (err: HttpErrorResponse) => {

        switch (err.status) {

          case 400:
            this.errorMessage.set(
              'Ungültige Eingaben.'
            );
            break;

          case 401:
            this.errorMessage.set(
              'Anmeldung fehlgeschlagen.'
            );
            break;

          case 429:
            this.errorMessage.set(
              'Zu viele Anmeldeversuche. Bitte später erneut versuchen.'
            );
            break;

          case 0:
            this.errorMessage.set(
              'Keine Verbindung zum Server.'
            );
            break;

          default:
            this.errorMessage.set(
              'Ein unerwarteter Fehler ist aufgetreten.'
            );
        }
      }
    });
  }

  
}