import { ConfirmationService, LeaveDecision } from '../../../../shared/ui/confirmation.service';
import { DestroyRef as ConfirmationScope, inject as injectConfirmation } from '@angular/core';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, HostListener, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, distinctUntilChanged, EMPTY, merge, startWith, Subject, switchMap, tap, timer } from 'rxjs';
import { AuthService } from '../../../../core/auth/auth.service';
import { ACCESS_POLICY, hasAllowedRole } from '../../../../core/auth/access-policy';
import { PageResponse } from '../../../../shared/models/page-response';
import { CustomerResponse } from '../../../customers/models/customer.models';
import { CustomerService } from '../../../customers/services/customer.service';
import { JobResponse } from '../../../jobs/models/job.models';
import { JobService } from '../../../jobs/services/job.service';
import { JobIllustration } from '../../../jobs/components/job-illustration';
import { amountCents, calculatePreview, formatCents, IntakePriority, provisionalDueDate, quantityMillis } from '../../intake-preview';

import { IntakeReview, IntakeSession as Session, StoredIntake } from '../../models/intake.models';
import { IntakeSubmissionService } from '../../services/intake-submission.service';
type Load<T> = {status: 'idle' | 'loading' | 'error'; message?: string} | {status: 'success'; data: T};
function trimmed(validator: ValidatorFn): ValidatorFn {
  return control => validator({value: typeof control.value === 'string' ? control.value.trim() : control.value} as AbstractControl);
}
function quantityValidator(unit: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    return quantityMillis(control.value, unit) === null ? {quantity: true} : null;
  };
}


@Component({selector: 'app-assignment-intake', imports: [ReactiveFormsModule, JobIllustration, RouterLink],
  templateUrl: './assignment-intake.html', styleUrl: './assignment-intake.scss', changeDetection: ChangeDetectionStrategy.OnPush})
export class AssignmentIntake implements OnInit {
 private readonly confirmations=injectConfirmation(ConfirmationService);
 private readonly confirmationScope=injectConfirmation(ConfirmationScope);

 readonly i18n=inject(I18nService);
  private readonly auth = inject(AuthService);
  private readonly customerService = inject(CustomerService);
  private readonly jobService = inject(JobService);
  private readonly submission = inject(IntakeSubmissionService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly refreshJobs = new Subject<void>();
  private readonly searches = new Subject<{term: string; page: number; immediate?: boolean}>();
  readonly canUse = computed(() => this.auth.isAuthenticated() && hasAllowedRole(this.auth.role(), ACCESS_POLICY.assignmentIntake));
  private readonly session = computed<Session>(() => ({user: this.auth.currentUser(), version: this.auth.getSessionVersion(), allowed: this.canUse()}));
  private readonly sessionChanges = toObservable(this.session);
  private readonly context = signal<Session | null>(null);
  readonly canEdit = computed(() => this.context() !== null && this.owns(this.context()!) && this.validId(this.context()!.user?.employeeId));
  readonly employeeName = computed(() => {const user = this.auth.currentUser(); return user ? `${user.firstName} ${user.lastName}` : '';});
  readonly customerMode = signal<'new' | 'existing'>('new');
  readonly searchTerm = signal('');
  readonly selectedCustomer = signal<CustomerResponse | null>(null);
  private readonly customerState = signal<Load<PageResponse<CustomerResponse>>>({status: 'idle'});
  private readonly jobState = signal<Load<JobResponse[]>>({status: 'idle'});
  readonly customerLoading = computed(() => this.canEdit() && this.customerState().status === 'loading');
  readonly customerPage = computed(() => {const state = this.customerState(); return this.canEdit() && state.status === 'success' ? state.data : null;});
  readonly customerError = computed(() => {const state = this.customerState(); return this.canEdit() && state.status === 'error' ? state.message : null;});
  readonly jobsLoading = computed(() => this.canEdit() && this.jobState().status === 'loading');
  readonly jobs = computed(() => {const state = this.jobState(); return this.canEdit() && state.status === 'success' ? state.data : [];});
  readonly jobQuery=signal('');
  readonly filteredJobs=computed(()=>{const q=this.jobQuery().trim().toLocaleLowerCase('de');return this.jobs().filter(job=>!q||(job.name+' '+job.description).toLocaleLowerCase('de').includes(q));});
  readonly draftCustomerName=computed(()=>{this.customerValues();if(!this.canEdit())return '';if(this.customerMode()==='existing'){const customer=this.selectedCustomer();return customer?customer.firstName+' '+customer.lastname:this.i18n.message('Noch kein Kunde gewählt');}const value=this.customerForm.getRawValue();return (value.firstName+' '+value.lastName).trim()||this.i18n.message('Neukunde');});
  readonly jobsLoaded = computed(() => this.canEdit() && this.jobState().status === 'success');
  readonly jobsError = computed(() => {const state = this.jobState(); return this.canEdit() && state.status === 'error' ? state.message : null;});
  readonly customerForm = this.fb.group({
    firstName: ['', [trimmed(Validators.required), trimmed(Validators.minLength(2)), trimmed(Validators.maxLength(255))]],
    lastName: ['', [trimmed(Validators.required), trimmed(Validators.minLength(2)), trimmed(Validators.maxLength(255))]],
    phone: ['', [trimmed(Validators.required), Validators.pattern(/^7\d{8}$/)]],
    email: ['', [trimmed(Validators.email), trimmed(Validators.maxLength(255))]],
    address: ['', [trimmed(Validators.maxLength(255))]]
  });
  readonly orderForm = this.fb.group({title: [this.i18n.message('Wäscheauftrag'), [trimmed(Validators.required), Validators.maxLength(255)]], description: ['', Validators.maxLength(2000)]});
  readonly positions = this.fb.array<ReturnType<typeof this.createPosition>>([]);
  private readonly positionValues = toSignal(this.positions.valueChanges, {initialValue: this.positions.getRawValue()});
  readonly lines = computed(() => {this.positionValues(); return this.canEdit() ? this.positions.controls : [];});
  readonly optionsForm = this.fb.group({
    priority: this.fb.control<IntakePriority>('NORMAL', [Validators.required, Validators.pattern(/^(NORMAL|EXPRESS)$/)]),
    paid: this.fb.control(false, control => typeof control.value === 'boolean' ? null : {payment: true})
  });
  private readonly customerValues = toSignal(this.customerForm.valueChanges, {initialValue: this.customerForm.getRawValue()});
  private readonly orderValues = toSignal(this.orderForm.valueChanges, {initialValue: this.orderForm.getRawValue()});
  private readonly optionValues = toSignal(this.optionsForm.valueChanges, {initialValue: this.optionsForm.getRawValue()});
  private readonly customerStatus = toSignal(this.customerForm.statusChanges, {initialValue: this.customerForm.status});
  private readonly orderStatus = toSignal(this.orderForm.statusChanges, {initialValue: this.orderForm.status});
  private readonly optionStatus = toSignal(this.optionsForm.statusChanges, {initialValue: this.optionsForm.status});
  private readonly positionStatus = toSignal(this.positions.statusChanges, {initialValue: this.positions.status});
  readonly attemptedReview = signal(false);
  private readonly reviewState = signal<IntakeReview | null>(null);
  private readonly previewClock = signal(new Date());
  readonly money = (cents:bigint)=>this.i18n.money(cents);
  quantityLabel(value: unknown): string {return String(value).replace('.', this.i18n.decimalSeparator());}
  readonly priority = computed(() => {this.optionValues(); return this.optionsForm.controls.priority.value;});
  readonly paymentSelected = computed(() => {this.optionValues(); return this.optionsForm.controls.paid.value;});
  readonly dueDate = computed(() => provisionalDueDate(this.priority(), this.previewClock()));
  readonly preview = computed(() => {
    this.positionValues();
    if (!this.canEdit() || !this.jobsLoaded() || this.jobsLoading()) return null;
    return calculatePreview(this.positions.controls.map(line => ({job: line.controls.job.value, quantity: line.controls.quantity.value})), this.priority(), this.paymentSelected());
  });
  readonly validationErrors = computed(() => {
    this.customerValues(); this.orderValues(); this.optionValues(); this.positionValues();
    this.customerStatus(); this.orderStatus(); this.optionStatus(); this.positionStatus();
    const errors: string[] = [];
    if (!this.canEdit()) return ['Keine gültige Sitzung für die Auftragsannahme.'];
    if (this.customerMode() === 'new') {
      const controls = this.customerForm.controls;
      if (controls.firstName.invalid || controls.firstName.disabled) errors.push('Vorname: 2–255 Zeichen erforderlich.');
      if (controls.lastName.invalid || controls.lastName.disabled) errors.push('Nachname: 2–255 Zeichen erforderlich.');
      if (controls.phone.invalid || controls.phone.disabled) errors.push('Telefon: neun Ziffern, beginnend mit 7.');
      if (controls.email.invalid) errors.push('E-Mail-Adresse prüfen (maximal 255 Zeichen).');
      if (controls.address.invalid) errors.push('Adresse darf höchstens 255 Zeichen enthalten.');
    } else {
      const selected = this.selectedCustomer();
      if (!selected || !this.validId(selected.id) || !this.customerPage()?.content.includes(selected) || this.customerLoading() || this.customerError())
        errors.push('Einen bestehenden Kunden aus den aktuellen Suchergebnissen auswählen.');
    }
    if (this.orderForm.controls.title.invalid || this.orderForm.controls.title.disabled) errors.push('Auftragstitel: 1–255 Zeichen erforderlich.');
    if (this.orderForm.controls.description.invalid) errors.push('Beschreibung darf höchstens 2.000 Zeichen enthalten.');
    if (this.optionsForm.invalid || this.optionsForm.disabled) errors.push('Priorität und Zahlungswahl prüfen.');
    if (!this.jobsLoaded() || this.jobsLoading()) errors.push('Leistungen müssen erfolgreich geladen sein.');
    if (!this.positions.length) errors.push('Mindestens eine Leistung auswählen.');
    else {
      if (this.positions.invalid || this.positions.disabled) errors.push('Alle Positionsmengen prüfen.');
      if (this.positions.controls.some(line => !this.jobs().includes(line.controls.job.value))) errors.push('Ausgewählte Leistungen müssen zum aktuellen Katalog gehören.');
      const preview = this.preview(); if (preview && !preview.ok) errors.push(preview.message);
    }
    return errors;
  });
  readonly canReview = computed(() => this.canEdit() && this.validationErrors().length === 0);
  private readonly fingerprint = computed(() => {
    this.customerValues(); this.orderValues(); this.optionValues(); this.positionValues();
    return JSON.stringify({mode: this.customerMode(), customer: this.customerMode() === 'new' ? this.customerForm.getRawValue() : this.selectedCustomer(),
      order: this.orderForm.getRawValue(), options: this.optionsForm.getRawValue(), positions: this.positions.getRawValue()});
  });
  readonly review = computed(() => {
    const value = this.reviewState();
    return value && this.canReview() && this.owns(value.session) && value.fingerprint === this.fingerprint() ? value : null;
  });
  openReview(): void {
    if (!this.canEdit() || this.draftLocked()) return;
    this.preflightError.set(null);
    this.attemptedReview.set(true);
    this.customerForm.markAllAsTouched(); this.orderForm.markAllAsTouched(); this.positions.markAllAsTouched(); this.optionsForm.markAllAsTouched();
    const preview = this.preview();
    if (!this.canReview() || !preview?.ok) return;
    this.previewClock.set(new Date());
    const fresh = this.customerForm.getRawValue(); const existing = this.selectedCustomer();
    const optional = (value: string | null) => value?.trim() || null;
    const customer = this.customerMode() === 'new'
      ? {id: null, firstName: fresh.firstName.trim(), lastName: fresh.lastName.trim(), phone: '+221' + fresh.phone, email: optional(fresh.email)?.toLowerCase() ?? null, address: optional(fresh.address)}
      : {id: existing!.id, firstName: existing!.firstName, lastName: existing!.lastname, phone: existing!.phone, email: existing!.email, address: existing!.address};
    this.reviewState.set({session: this.context()!, fingerprint: this.fingerprint(), title: this.orderForm.controls.title.value.trim(),
      description: optional(this.orderForm.controls.description.value), customer, priority: this.priority(), paymentSelected: this.paymentSelected(), dueDate: this.dueDate(),
      lines: preview.lines, subtotal: preview.subtotal, surcharge: preview.surcharge, total: preview.total, paid: preview.paid, balance: preview.balance});
  }
  backToEditing(): void {
    const state=this.submission.state();
    if (state.phase==='rejected') {
      const review=this.submission.editRejected();
      if (review && (review.fingerprint!==this.fingerprint() || !this.jobsLoaded())) this.restoreRejectedDraft(review);
    } else if (state.phase!=='idle') return;
    this.reviewState.set(null); this.preflightError.set(null);
  }

  readonly submissionState = this.submission.state;
  readonly saving = computed(() => this.submissionState().phase === 'sending');
  readonly draftLocked = computed(() => this.submissionState().phase !== 'idle');
  readonly displayReview = computed(() => {
    if (!this.canEdit()) return null;
    const state = this.submissionState();
    return state.phase !== 'idle' && state.phase !== 'success' ? state.attempt.review : state.phase === 'idle' ? this.review() : null;
  });
  readonly savedResult = computed(() => {const state=this.submissionState();return this.canEdit() && state.phase==='success' ? state.result : null;});
  readonly submitMessage = computed(() => {const state=this.submissionState();return state.phase==='rejected'||state.phase==='uncertain' ? state.message : null;});
  readonly preflightError = signal<string | null>(null);
  readonly restorationNotice = signal<string | null>(null);
  private restoredPositions: {jobId: number; quantity: string}[] | null = null;
  readonly storedPriceChanged = computed(() => {
    const state=this.submissionState();
    return state.phase==='success' && (amountCents(state.result.invoice.amountTotal)!==state.attempt.review.total ||
      state.result.invoice.lines.some(line=>{const original=state.attempt.review.lines.find(item=>item.job.id===line.jobId);return !original || line.unit!==original.job.unit || amountCents(line.unitPrice)!==original.unitCents;}));
  });
  serverMoney(value: number): string {return this.i18n.money(amountCents(value)!);}
  serverDate(value: string): string {return new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));}
  saveIntake(): void {
    if (!this.canEdit()) return;
    const state=this.submissionState();
    if (state.phase==='rejected') {this.submission.retry();return;}
    const review=this.review();
    if (state.phase!=='idle' || !review || !this.canReview()) return;
    this.preflightError.set(null);
    try {this.submission.submit(review);} catch {this.preflightError.set('Die sichere Übermittlung konnte nicht vorbereitet werden. Es wurde keine Anfrage gesendet.');}
  }
  retryIntake(): void {if (this.canEdit() && this.submissionState().phase==='uncertain') this.submission.retry();}
  newIntake(): void {
    if (!this.canEdit() || !this.submission.startNew()) return;
    this.clearDraft(); this.refreshJobs.next();
  }
  private restoreRejectedDraft(review: IntakeReview): void {
    this.clearDraft();
    this.customerForm.setValue({firstName:review.customer.firstName,lastName:review.customer.lastName,phone:review.customer.phone.slice(4),email:review.customer.email??'',address:review.customer.address??''});
    this.orderForm.setValue({title:review.title,description:review.description??''});
    this.optionsForm.setValue({priority:review.priority,paid:review.paymentSelected});
    this.orderForm.markAsDirty();this.customerForm.markAsDirty();
    this.restoredPositions=review.lines.map(line=>({jobId:line.job.id,quantity:line.quantity}));
    this.restorationNotice.set('Entwurf wiederhergestellt. Aktuelle Leistungen werden geladen; Bestandskunden bitte erneut auswählen.');
    this.refreshJobs.next();
    if (review.customer.id!==null) {this.customerMode.set('existing');this.searchTerm.set(review.customer.phone);this.searches.next({term:review.customer.phone,page:0,immediate:true});}
  }

  private readonly price = new Intl.NumberFormat('de-DE', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  formatPrice(value: number): string {const cents=amountCents(value);return cents===null?'—':this.i18n.money(cents);}
  unitLabel(unit: string): string {return unit === 'piece' ? this.i18n.message('Stück') : unit;}
  private validId(value: unknown): value is number {return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;}
  private owns(session: Session): boolean {return this.canUse() && this.auth.currentUser() === session.user && this.auth.getSessionVersion() === session.version;}

  ngOnInit(): void {
    this.sessionChanges.pipe(startWith(this.session()), distinctUntilChanged((a, b) => a.user === b.user && a.version === b.version && a.allowed === b.allowed),
      switchMap(session => {
        this.clearDraft(); this.context.set(session);
        if (!this.owns(session) || !this.validId(session.user?.employeeId)) return EMPTY;
        return merge(
          this.refreshJobs.pipe(startWith(undefined), switchMap(() => {
            if (this.draftLocked()) return EMPTY;
            this.jobState.set({status: 'loading'});
            return this.jobService.findAll().pipe(tap(data => {if (this.owns(session)) {
              this.jobState.set({status:'success',data});
              if (this.restoredPositions) {
                const restore=this.restoredPositions;this.restoredPositions=null;
                for (const item of restore) {const job=data.find(job=>job.id===item.jobId);if(job){const line=this.createPosition(job);line.controls.quantity.setValue(item.quantity);this.positions.push(line);}}
                this.positions.markAsDirty();
                if (this.positions.length!==restore.length) this.restorationNotice.set('Nicht mehr verfügbare Leistungen wurden nicht übernommen. Positionen und Kundenauswahl prüfen.');
              }
            }}),
              catchError(error => {if (this.owns(session)) this.jobState.set({status: 'error', message: this.message(error, 'Leistungen')}); return EMPTY;}));
          })),
          this.searches.pipe(switchMap(request => {
            if (this.customerMode() !== 'existing' || request.term.length < 2) {this.customerState.set({status: 'idle'}); return EMPTY;}
            this.customerState.set({status: 'loading'});
            return timer(request.immediate ? 0 : 300).pipe(switchMap(() => this.customerService.search(request.term, request.page, 10)),
              tap(data => {if (this.matches(session, request.term)) this.customerState.set({status: 'success', data});}),
              catchError(error => {if (this.matches(session, request.term)) this.customerState.set({status: 'error', message: this.message(error, 'Kunden')}); return EMPTY;}));
          }))
        );
      }), takeUntilDestroyed(this.destroyRef)).subscribe();
  }
  private matches(session: Session, term: string): boolean {return this.owns(session) && this.customerMode() === 'existing' && this.searchTerm().trim() === term;}
  setCustomerMode(mode: 'new' | 'existing'): void {
    if (!this.canEdit() || this.draftLocked() || this.review() || mode === this.customerMode()) return;

const proceed=()=>{
    this.customerForm.reset(); this.selectedCustomer.set(null); this.searchTerm.set(''); this.customerMode.set(mode);
    this.searches.next({term: '', page: 0});

};
if(this.customerForm.dirty || this.selectedCustomer())this.confirmations.run(this.i18n.message('Kundenauswahl und erfasste Kundendaten verwerfen?'),proceed,this.confirmationScope);else proceed();
}
  searchCustomers(value: string): void {
    if (!this.canEdit() || this.draftLocked() || this.review() || this.customerMode() !== 'existing') return;
    this.searchTerm.set(value); this.selectedCustomer.set(null); this.customerState.set({status: 'idle'});
    this.searches.next({term: value.trim(), page: 0});
  }
  customerPageMove(delta: -1 | 1): void {
    const page = this.customerPage();
    if (!this.canEdit() || this.draftLocked() || this.review() || this.customerMode() !== 'existing' || !page || this.customerLoading()) return;
    const target = page.number + delta;
    if (target < 0 || target >= page.totalPages) return;
    this.selectedCustomer.set(null); this.searches.next({term: this.searchTerm().trim(), page: target, immediate: true});
  }
  retryCustomers(): void {if (this.canEdit() && !this.draftLocked() && !this.review() && !this.customerLoading()) this.searches.next({term: this.searchTerm().trim(), page: 0, immediate: true});}
  selectCustomer(customer: CustomerResponse): void {
    if (!this.canEdit() || this.draftLocked() || this.review() || this.customerMode() !== 'existing' || !this.validId(customer.id)) return;
    const match = this.customerPage()?.content.find(c => c === customer);
    if (match) this.selectedCustomer.set(match);
  }
  private createPosition(job: JobResponse) {
    return this.fb.group({job: this.fb.control(job), quantity: ['1', [Validators.required, quantityValidator(job.unit)]]});
  }
  addJob(job: JobResponse): void {
    if (!this.canEdit() || this.draftLocked() || this.review() || this.jobsLoading() || !this.jobs().includes(job) || !this.validId(job.id)) return;
    const existing = this.positions.controls.find(line => line.controls.job.value.id === job.id);
    if (existing) return; // One editable row per catalogue item.
    this.positions.push(this.createPosition(job)); this.positions.markAsDirty();
  }
  adjustQuantity(index:number,delta:number):void {
    if(!this.canEdit()||this.draftLocked()||this.review()||!Number.isInteger(index)||index<0||index>=this.positions.length||![-1,1].includes(delta))return;
    const line=this.positions.at(index);if(!line||line.controls.job.value.unit!=='piece')return;
    const value=Number(line.controls.quantity.value);if(!Number.isSafeInteger(value)||value<1||value+delta<1||value+delta>999999999)return;
    line.controls.quantity.setValue(String(value+delta));line.controls.quantity.markAsDirty();this.positions.markAsDirty();
  }
  removeJob(index: number): void {if (this.canEdit() && !this.draftLocked() && !this.review() && Number.isInteger(index) && index >= 0 && index < this.positions.length) {this.positions.removeAt(index); this.positions.markAsDirty();}}
  isSelected(id: number): boolean {this.positionValues(); return this.positions.controls.some(line => line.controls.job.value.id === id);}
  loadJobs(): void {
    if (!this.canEdit() || this.draftLocked() || this.review() || this.jobsLoading()) return;

const proceed=()=>{
    this.positions.clear(); this.refreshJobs.next();

};
if(this.positions.length)this.confirmations.run(this.i18n.message('Leistungen neu laden und bisherige Positionen verwerfen?'),proceed,this.confirmationScope);else proceed();
}
  private clearDraft(): void {
    this.jobQuery.set('');
    this.preflightError.set(null);this.restorationNotice.set(null);this.restoredPositions=null;
    this.reviewState.set(null); this.attemptedReview.set(false); this.optionsForm.reset({priority: 'NORMAL', paid: false});
    this.customerForm.reset(); this.orderForm.reset({title: this.i18n.message('Wäscheauftrag'), description: ''}); this.positions.clear(); this.positions.markAsPristine(); this.positions.markAsUntouched();
    this.customerMode.set('new'); this.selectedCustomer.set(null); this.searchTerm.set('');
    this.customerState.set({status: 'idle'}); this.jobState.set({status: 'idle'});
  }
  canLeave(): LeaveDecision {
    const context = this.context();
    if (!context || !this.owns(context)) return true; // Session end must never be trapped by a draft.
    const phase=this.submissionState().phase;
    if (phase==='success') return true;
    if (phase==='sending' || phase==='uncertain') return this.confirmations.confirm(this.i18n.message('Der Speicherzustand ist noch nicht geklärt. Der Auftrag kann gespeichert werden. Innerhalb dieser Sitzung kannst du zur Aufnahme zurückkehren; Seite wirklich verlassen?'));
    if (phase==='rejected') return this.confirmations.confirm(this.i18n.message('Die Aufnahme wurde abgelehnt. Prüfansicht verlassen?'));
    return !(this.customerForm.dirty || this.orderForm.dirty || this.positions.dirty || this.optionsForm.dirty || this.selectedCustomer()) || this.confirmations.confirm(this.i18n.message('Ungespeicherten Entwurf verwerfen?'));
  }
  @HostListener('window:beforeunload', ['$event']) beforeUnload(event: BeforeUnloadEvent): void {
    if (this.submissionState().phase!=='success' && this.context() && this.owns(this.context()!) && (this.draftLocked() || this.customerForm.dirty || this.orderForm.dirty || this.positions.dirty || this.optionsForm.dirty || this.selectedCustomer())) {event.preventDefault(); event.returnValue = '';}
  }
  private message(error: unknown, noun: string): string {
    if (!(error instanceof HttpErrorResponse)) return `${noun} konnten nicht geladen werden.`;
    if (error.status === 0) return 'Keine Verbindung zum Server.';
    if (error.status === 401) return 'Deine Sitzung ist abgelaufen.';
    if (error.status === 403) return `Keine Berechtigung zum Anzeigen der ${noun}.`;
    return `${noun} konnten nicht geladen werden.`;
  }
}
