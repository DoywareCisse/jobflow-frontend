import { ConfirmationDialog } from './shared/ui/confirmation-dialog';
import { Component, inject, effect } from '@angular/core';

import { Router, RouterOutlet } from '@angular/router';

import { AuthService } from './core/auth/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ConfirmationDialog],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {

  private readonly authService = inject(AuthService);

  private readonly router = inject(Router);

  constructor() {

    let hadSession = this.authService.isAuthenticated();

    effect(() => {
      const authenticated = this.authService.isAuthenticated();
      const sessionLost = hadSession && !authenticated;
      hadSession = authenticated;

      if (
        sessionLost &&
        !['/login','/customer/login','/kiosk'].some(path=>{const destination=this.router.getCurrentNavigation()?.extractedUrl.toString();return this.router.url===path||this.router.url.startsWith(path+'?')||destination===path||destination?.startsWith(path+'?');})
      ) {

        void this.router.navigate(['/login'], {
          replaceUrl: true
        });

      }

    });

  }

}