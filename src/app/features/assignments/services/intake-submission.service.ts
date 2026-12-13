import { computed, DestroyRef, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { ACCESS_POLICY, hasAllowedRole } from '../../../core/auth/access-policy';
import { buildIntakeRequest, intakeKey, validStoredIntake } from '../intake-contract';
import { IntakeAttempt, IntakeReview, IntakeSession, IntakeSubmissionState } from '../models/intake.models';

/** One in-memory command, retained across route changes but never across sessions/reloads. */
@Injectable({providedIn: 'root'})
export class IntakeSubmissionService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cancel = new Subject<void>();
  private readonly raw = signal<IntakeSubmissionState>({phase: 'idle'});
  readonly state = computed<IntakeSubmissionState>(() => {
    const state = this.raw(); return state.phase === 'idle' || this.owns(state.attempt.session) ? state : {phase: 'idle'};
  });
  constructor() {
    effect(() => {
      this.auth.currentUser(); this.auth.role(); this.auth.isAuthenticated();
      untracked(() => {const state = this.raw(); if (state.phase !== 'idle' && !this.owns(state.attempt.session)) {this.cancel.next();this.raw.set({phase:'idle'});}});
    });
  }
  private owns(session: IntakeSession): boolean {
    const user = this.auth.currentUser();
    return this.auth.isAuthenticated() && hasAllowedRole(this.auth.role(),ACCESS_POLICY.assignmentIntake) && user === session.user &&
      this.auth.getSessionVersion() === session.version && Number.isSafeInteger(user?.employeeId) && (user?.employeeId ?? 0)>0;
  }
  submit(review: IntakeReview): void {
    if (this.state().phase !== 'idle' || !this.owns(review.session)) return;
    const previous=this.raw();if(previous.phase!=='idle' && !this.owns(previous.attempt.session))this.cancel.next();
    const request = buildIntakeRequest(review); const body = JSON.stringify(request); const key = intakeKey();
    // A detached receipt protects the frozen submission from later form mutations.
    const frozenReview = {...review, customer:{...review.customer}, lines:review.lines.map(line=>({...line,job:{...line.job}}))};
    this.send({session:review.session,review:frozenReview,request:JSON.parse(body),body,key,uncertain:false});
  }
  retry(): void {
    const state = this.state();
    if ((state.phase === 'uncertain' || state.phase === 'rejected') && this.owns(state.attempt.session)) this.send(state.attempt);
  }
  editRejected(): IntakeReview | null {
    const state = this.state(); if (state.phase !== 'rejected') return null;
    this.raw.set({phase:'idle'}); return state.attempt.review;
  }
  startNew(): boolean {
    if (this.state().phase !== 'success') return false;
    this.raw.set({phase:'idle'}); return true;
  }
  private send(attempt: IntakeAttempt): void {
    if (!this.owns(attempt.session)) return;
    this.raw.set({phase:'sending',attempt});
    this.http.post<{data:unknown}>('/api/assignments',attempt.body,{headers:{'Content-Type':'application/json','Idempotency-Key':attempt.key}})
      .pipe(takeUntil(this.cancel),takeUntilDestroyed(this.destroyRef)).subscribe({
        next: response => {
          if (!this.owns(attempt.session)) return;
          if (!response || !validStoredIntake(response.data,attempt.request)) {
            this.raw.set({phase:'uncertain',attempt:{...attempt,uncertain:true},message:'Die Antwort konnte nicht sicher diesem Auftrag zugeordnet werden. Die Aufnahme kann gespeichert sein. Nur dieselbe Anfrage erneut prüfen.'});return;
          }
          this.raw.set({phase:'success',attempt,result:response.data});
        },
        error: (error: unknown) => {
          if (!this.owns(attempt.session)) return;
          const status=error instanceof HttpErrorResponse ? error.status : 0;
          const serverMessage=error instanceof HttpErrorResponse && typeof error.error?.message==='string' ? error.error.message : '';
          const uncertain=attempt.uncertain || ![400,403,404,409,422].includes(status) || serverMessage.includes('Idempotency-Key was already used');
          const message=uncertain
            ? 'Speicherung nicht bestätigt. Es kann bereits ein Auftrag bestehen. Du kannst dieselbe Anfrage mit demselben Schlüssel bewusst erneut prüfen; keinen neuen Auftrag erfassen, bevor der Zustand geklärt ist.'
            : status===403 ? 'Keine Berechtigung zum Speichern dieser Aufnahme. Deine Sitzung bleibt erhalten.'
            : status===404 ? 'Kunde, Mitarbeiter oder Leistung ist nicht mehr verfügbar. Angaben neu prüfen.'
            : status===409 ? (serverMessage.includes('Phone') ? 'Die Telefonnummer ist bereits vergeben. Kundenauswahl prüfen.' : serverMessage.includes('Email') ? 'Die E-Mail-Adresse ist bereits vergeben.' : 'Konflikt bei der Aufnahme. Kundenauswahl und aktuelle Katalogdaten prüfen.')
            : 'Die Aufnahme wurde abgelehnt. Kundendaten, Auftrag und Mengen prüfen.';
          this.raw.set({phase:uncertain?'uncertain':'rejected',attempt:{...attempt,uncertain},message});
        }
      });
  }
}
