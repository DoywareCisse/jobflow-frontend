import { I18nService } from '../../../core/i18n/i18n.service';
import { LanguagePicker } from '../../../core/i18n/language-picker';
import { AppIcon } from '../../../shared/ui/app-icon';

import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { SessionLifecycleService } from '../../../core/auth/session-lifecycle.service';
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
  imports: [ReactiveFormsModule, AppIcon, LanguagePicker],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
 readonly i18n=inject(I18nService);

  constructor() { inject(SessionLifecycleService).beginLoginIdle(); }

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

  // 1. Mehrfachanfragen verhindern
  if (this.loading()) {
    return;
  }

  // 2. Alte Meldungen entfernen
  this.errorMessage.set('');
  this.successMessage.set('');

  // 3. Formular validieren
  if (this.loginForm.invalid) {
    this.loginForm.markAllAsTouched();
    return;
  }

  // 4. Request vorbereiten
  const request = this.loginForm.getRawValue();

  // 5. Loading State aktivieren
  this.loading.set(true);

  let loginSucceeded = false;

  // 6. Login ausführen
  this.authService.login(request)
    .pipe(
      finalize(() => this.loading.set(false))
    )
    .subscribe({

      next: user => {

        loginSucceeded = true;

        this.successMessage.set(
          `Willkommen, ${user.firstName}!`
        );

        this.loginForm.controls.password.reset();

        void this.router.navigate(
          ['/dashboard'],
          { replaceUrl: true }
        );
      },

      error: (error: unknown) => {

        if (error instanceof HttpErrorResponse) {

          switch (error.status) {

            case 400:
              this.errorMessage.set(
                'Ungültige Eingabedaten.'
              );
              break;

            case 401:
              this.errorMessage.set(
                'Anmeldung fehlgeschlagen.'
              );
              break;

            case 403:
              this.errorMessage.set(
                'Die Anmeldung konnte nicht abgeschlossen werden.'
              );
              break;

            case 429:
              this.errorMessage.set(
                'Zu viele Anmeldeversuche. Bitte warte.'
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

        } else {

          this.errorMessage.set(
            'Die Anmeldung konnte nicht abgeschlossen werden.'
          );
        }
      },

      complete: () => {

        if (!loginSucceeded) {
          this.errorMessage.set(
            'Die Anmeldung wurde abgebrochen.'
          );
        }
      }
    });
}

  
}