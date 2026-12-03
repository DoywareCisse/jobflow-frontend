import { Component, inject } from '@angular/core';

import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-application-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './application-layout.html',
  styleUrl: './application-layout.scss'
})
export class ApplicationLayout {

  private readonly authService = inject(AuthService);

  logout(): void {
    this.authService.logout();
  }

}