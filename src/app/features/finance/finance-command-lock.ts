import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';

@Injectable({ providedIn: 'root' })
export class FinanceCommandLock {
  private readonly auth = inject(AuthService);
  private readonly raw = signal<{
    key: string;
    area: 'expense' | 'recurring';
    returnTo: string;
    user: ReturnType<AuthService['currentUser']>;
    version: number;
  } | null>(null);
  readonly current = computed(() => {
    const s = this.raw();
    return s &&
      this.auth.isAuthenticated() &&
      this.auth.role() === 'ADMIN' &&
      s.user === this.auth.currentUser() &&
      s.version === this.auth.getSessionVersion()
      ? s
      : null;
  });
  constructor() {
    effect(() => {
      this.auth.currentUser();
      this.auth.role();
      untracked(() => {
        if (this.raw() && !this.current()) this.raw.set(null);
      });
    });
  }
  acquire(key: string, area: 'expense' | 'recurring', returnTo: string): boolean {
    if (this.current() || !this.auth.isAuthenticated() || this.auth.role() !== 'ADMIN')
      return false;
    this.raw.set({
      key,
      area,
      returnTo,
      user: this.auth.currentUser(),
      version: this.auth.getSessionVersion(),
    });
    return true;
  }
  release(key: string): void {
    if (this.raw()?.key === key) this.raw.set(null);
  }
}
