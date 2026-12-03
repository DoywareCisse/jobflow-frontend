import { Component, inject, effect } from '@angular/core';

import { Router, RouterOutlet } from '@angular/router';

import { AuthService } from './core/auth/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {

  private readonly authService = inject(AuthService);

  private readonly router = inject(Router);

  constructor() {

    effect(() => {

      if (
        !this.authService.isAuthenticated() &&
        this.router.url !== '/login'
      ) {

        void this.router.navigate(['/login'], {
          replaceUrl: true
        });

      }

    });

  }

}