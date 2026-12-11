import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, distinctUntilChanged, EMPTY, startWith, Subject, switchMap, tap } from 'rxjs';
import { AuthService } from '../../../../core/auth/auth.service';
import { ACCESS_POLICY, hasAllowedRole } from '../../../../core/auth/access-policy';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { JobResponse } from '../../models/job.models';
import { JobService } from '../../services/job.service';

type JobSession = { user: CurrentUser | null; version: number; role: UserRole | null; allowed: boolean };
type JobListState =
  | { status: 'idle' }
  | { status: 'loading'; session: JobSession }
  | { status: 'success'; session: JobSession; jobs: JobResponse[] }
  | { status: 'error'; session: JobSession; message: string };

@Component({
  selector: 'app-job-list',
  templateUrl: './job-list.html',
  styleUrl: './job-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class JobList implements OnInit {
  private readonly service = inject(JobService);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly refresh = new Subject<void>();
  private readonly state = signal<JobListState>({ status: 'idle' });

  readonly canViewJobs = computed(() => this.auth.isAuthenticated() &&
    hasAllowedRole(this.auth.role(), ACCESS_POLICY.jobs));
  private readonly session = computed<JobSession>(() => ({
    user: this.auth.currentUser(), version: this.auth.getSessionVersion(),
    role: this.auth.role(), allowed: this.canViewJobs()
  }));
  private readonly sessionChanges = toObservable(this.session);
  // Hide previous-session data immediately, before the reactive cancellation runs.
  private readonly visibleState = computed<JobListState>(() => {
    const state = this.state();
    return state.status !== 'idle' && this.belongsToSession(state.session) ? state : { status: 'idle' };
  });
  readonly loading = computed(() => this.visibleState().status === 'loading');
  readonly jobs = computed(() => {
    const state = this.visibleState();
    return state.status === 'success' ? state.jobs : [];
  });
  readonly loaded = computed(() => this.visibleState().status === 'success');
  readonly empty = computed(() => this.loaded() && this.jobs().length === 0);
  private readonly priceFormatter = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  formatPrice(value: number): string { return this.priceFormatter.format(value); }
  unitLabel(unit: string): string { return unit === 'piece' ? 'Stück' : unit; }
  readonly errorMessage = computed(() => {
    const state = this.visibleState();
    return state.status === 'error' ? state.message : null;
  });

  ngOnInit(): void {
    combineLatest([
      this.sessionChanges.pipe(startWith(this.session()), distinctUntilChanged()),
      this.refresh.pipe(startWith(undefined))
    ]).pipe(
      switchMap(([session]) => {
        if (!session.allowed || !this.belongsToSession(session)) {
          this.state.set({ status: 'idle' });
          return EMPTY;
        }
        this.state.set({ status: 'loading', session });
        return this.service.findAll().pipe(
          tap(jobs => {
            if (this.belongsToSession(session)) this.state.set({ status: 'success', session, jobs });
          }),
          catchError((error: unknown) => {
            if (this.belongsToSession(session)) {
              this.state.set({ status: 'error', session, message: this.resolveErrorMessage(error) });
            }
            return EMPTY;
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe();
  }

  loadJobs(): void {
    if (this.canViewJobs() && !this.loading()) this.refresh.next();
  }

  private belongsToSession(session: JobSession): boolean {
    return this.canViewJobs() && this.auth.currentUser() === session.user &&
      this.auth.getSessionVersion() === session.version && this.auth.role() === session.role;
  }

  private resolveErrorMessage(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) return 'Ein unerwarteter Fehler ist aufgetreten.';
    switch (error.status) {
      case 0: return 'Keine Verbindung zum Server.';
      case 401: return 'Deine Sitzung ist abgelaufen.';
      case 403: return 'Keine Berechtigung zum Anzeigen der Leistungen.';
      default: return 'Leistungen konnten nicht geladen werden.';
    }
  }
}
