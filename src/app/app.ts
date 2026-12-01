import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './core/auth/auth.service';
import { HttpClient } from '@angular/common/http';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  readonly authService = inject(AuthService);
  protected readonly title = signal('jobflow-frontend');
  private readonly http = inject(HttpClient);

testProtectedRequest(): void {

  this.http.get('/api/invoices').subscribe({

    next: () => {
      console.log('Protected request successful');
    },

    error: error => {
      console.log('HTTP status:', error.status);
    }

  });
}
}
