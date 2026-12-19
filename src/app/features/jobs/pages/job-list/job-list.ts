import { ConfirmationService, LeaveDecision } from '../../../../shared/ui/confirmation.service';
import { DestroyRef as ConfirmationScope, inject as injectConfirmation } from '@angular/core';
import { amountCents } from '../../../assignments/intake-preview';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, distinctUntilChanged, EMPTY, startWith, Subject, switchMap, takeUntil, tap } from 'rxjs';
import { AuthService } from '../../../../core/auth/auth.service';
import { ACCESS_POLICY, hasAllowedRole } from '../../../../core/auth/access-policy';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { JOB_ILLUSTRATIONS } from '../../models/job-illustrations';
import { RouterLink } from '@angular/router';
import { JobResponse } from '../../models/job.models';
import { JobIllustration } from '../../components/job-illustration';
import { JobService } from '../../services/job.service';

type JobSession = { user: CurrentUser | null; version: number; role: UserRole | null; allowed: boolean };
type JobListState =
  | { status: 'idle' }
  | { status: 'loading'; session: JobSession }
  | { status: 'success'; session: JobSession; jobs: JobResponse[] }
  | { status: 'error'; session: JobSession; message: string };

type ImageEditor = { session: JobSession; job: JobResponse; key: string; phase: 'editing' | 'saving' | 'error' | 'uncertain'; message?: string };

@Component({
  selector: 'app-job-list',
  imports: [JobIllustration,RouterLink],
  templateUrl: './job-list.html',
  styleUrl: './job-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class JobList implements OnInit {
 private readonly confirmations=injectConfirmation(ConfirmationService);
 private readonly confirmationScope=injectConfirmation(ConfirmationScope);

 readonly i18n=inject(I18nService);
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
  readonly query=signal('');
  readonly filteredJobs=computed(()=>{const term=this.query().trim().toLocaleLowerCase();return this.jobs().filter(job=>!term||[job.name,job.description].some(value=>value.toLocaleLowerCase().includes(term)));});
  readonly loaded = computed(() => this.visibleState().status === 'success');
  readonly empty = computed(() => this.loaded() && this.jobs().length === 0);
formatPrice(value: number): string { const cents=amountCents(value);return cents===null?'—':this.i18n.money(cents); }
  unitLabel(unit: string): string { return unit === 'piece' ? this.i18n.message('Stück') : unit; }
  readonly errorMessage = computed(() => {
    const state = this.visibleState();
    return state.status === 'error' ? state.message : null;
  });

  private readonly cancelEdit = new Subject<void>();
  private readonly imageState = signal<ImageEditor | null>(null);
  private readonly notice = signal<{ session: JobSession; message: string } | null>(null);
  readonly canManageImages = computed(() => this.canViewJobs() && hasAllowedRole(this.auth.role(), ACCESS_POLICY.jobManagement));
  readonly imageOptions = Object.entries(JOB_ILLUSTRATIONS).map(([key, value]) => ({ key, label: value.label }));
  readonly imageEditor = computed(() => {
    const editor = this.imageState();
    return editor && this.canManageImages() && this.belongsToSession(editor.session) ? editor : null;
  });
  readonly imageSaving = computed(() => this.imageEditor()?.phase === 'saving');
  readonly imageNotice = computed(() => {
    const notice = this.notice(); return notice && this.belongsToSession(notice.session) ? notice.message : null;
  });
  openImageEditor(job: JobResponse): void {
    if (!this.canManageImages() || this.imageSaving() || this.loading() || !this.jobs().includes(job) || !Number.isSafeInteger(job.id) || job.id <= 0) return;
    if (this.imageEditor()) return;
    this.notice.set(null);
    this.imageState.set({ session: this.session(), job, key: job.illustrationKey ?? 'GENERAL', phase: 'editing' });
  }
  chooseImage(key: string): void {
    const editor = this.imageEditor();
    if (!editor || editor.phase === 'saving' || editor.phase === 'uncertain' || !Object.hasOwn(JOB_ILLUSTRATIONS, key)) return;
    this.imageState.set({ ...editor, key, phase: 'editing' });
  }
  cancelImageEditor(): void {
    if (this.imageSaving()) return;
    this.cancelEdit.next(); this.imageState.set(null);
  }
  saveImage(): void {
    const editor = this.imageEditor();
    if (!editor || !Number.isSafeInteger(editor.job.id) || editor.job.id <= 0 || editor.phase === 'saving' || editor.phase === 'uncertain' || !Object.hasOwn(JOB_ILLUSTRATIONS, editor.key) ||
        editor.key === (editor.job.illustrationKey ?? 'GENERAL')) return;
    this.imageState.set({ ...editor, phase: 'saving' });
    this.service.updateIllustration(editor.job.id, editor.key).pipe(takeUntil(this.cancelEdit), takeUntilDestroyed(this.destroyRef)).subscribe({
      next: job => {
        if (!this.belongsToSession(editor.session) || !this.canManageImages()) return;
        if (!job || job.id !== editor.job.id || job.illustrationKey !== editor.key) {
          this.imageState.set({ ...editor, phase: 'uncertain', message: 'Die Bestätigung konnte nicht zugeordnet werden. Bitte die Liste neu laden und das gespeicherte Bild prüfen.' }); return;
        }
        this.imageState.set(null);
        this.notice.set({ session: editor.session, message: 'Bildzuordnung gespeichert. Die Liste wird neu geladen.' });
        this.refresh.next();
      },
      error: (error: unknown) => {
        if (!this.belongsToSession(editor.session) || !this.canManageImages()) return;
        const uncertain = !(error instanceof HttpErrorResponse) || error.status === 0 || error.status >= 500;
        this.imageState.set({ ...editor, phase: uncertain ? 'uncertain' : 'error', message: uncertain
          ? 'Speicherung nicht bestätigt. Bitte die Liste neu laden und die Zuordnung prüfen; nicht automatisch erneut speichern.'
          : 'Bildzuordnung konnte nicht gespeichert werden. Berechtigung oder Aktualität der Leistung prüfen.' });
      }
    });
  }

  ngOnInit(): void {
    combineLatest([
      this.sessionChanges.pipe(startWith(this.session()), distinctUntilChanged()),
      this.refresh.pipe(startWith(undefined))
    ]).pipe(
      switchMap(([session]) => {
        this.cancelEdit.next(); this.imageState.set(null);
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
    if (!this.canViewJobs() || this.loading() || this.imageSaving()) return;

const proceed=()=>{
    this.refresh.next();

};
if(this.imageEditor())this.confirmations.run(this.i18n.message('Bildauswahl schließen und gespeicherte Zuordnung neu laden?'),proceed,this.confirmationScope);else proceed();
}

  canLeave(): LeaveDecision {
    const editor = this.imageEditor();
    if (!editor) return true;
    if (editor.phase === 'saving' || editor.phase === 'uncertain')
      return this.confirmations.confirm(this.i18n.message('Die Speicherung ist noch nicht geklärt und kann trotzdem wirksam werden. Seite verlassen und die gespeicherte Zuordnung später prüfen?'));
    return editor.key === (editor.job.illustrationKey ?? 'GENERAL') || this.confirmations.confirm(this.i18n.message('Ungespeicherte Bildauswahl verwerfen?'));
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
