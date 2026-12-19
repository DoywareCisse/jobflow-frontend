import { readLeave } from '../../../../shared/ui/confirmation-testing';
import { ConfirmationService } from '../../../../shared/ui/confirmation.service';
import { of as confirmationResult } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JobList } from './job-list';
import { AuthService } from '../../../../core/auth/auth.service';
import { CurrentUser, UserRole } from '../../../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../../../core/auth/testing/auth.fixtures';
import { TEST_JOB, TEST_KG_JOB } from '../../testing/job.fixtures';

describe('JobList', () => {
  let fixture: ComponentFixture<JobList>;
  let http: HttpTestingController;
  const user = signal<CurrentUser | null>(null);
  let version = 1;
  const auth = {
    currentUser: user.asReadonly(), role: computed(() => user()?.role ?? null),
    isAuthenticated: computed(() => user() !== null), getSessionVersion: () => version
  };
  beforeEach(() => {
    version = 1; user.set({ ...TEST_CURRENT_USER });
    TestBed.configureTestingModule({ imports: [JobList], providers: [
      provideRouter([]),provideHttpClient(), provideHttpClientTesting(), { provide: AuthService, useValue: auth }
    ] });
    http = TestBed.inject(HttpTestingController); fixture = TestBed.createComponent(JobList);
  });
  afterEach(() => { try { http.verify(); } finally { vi.restoreAllMocks(); TestBed.resetTestingModule(); } });
  function root(): HTMLElement { return fixture.nativeElement; }
  function render(): void { fixture.detectChanges(); TestBed.tick(); fixture.detectChanges(); }
  function request() { return http.expectOne('/api/jobs'); }

  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE', 'ACCOUNTING'])('should read the entire catalogue once for %s', role => {
    user.set({ ...TEST_CURRENT_USER, role }); render();
    request().flush({ data: [TEST_JOB] }); render();
    expect(root().querySelector('tbody')!.textContent).toContain(TEST_JOB.name);
    expect(root().querySelector('tbody')!.textContent).toContain(TEST_JOB.description);
    expect(root().querySelector('tbody')!.textContent).toContain('500,00 f');
    expect(root().querySelector('tbody')!.textContent).toContain('Stück');
    expect(Array.from(root().querySelectorAll('th'), th => th.textContent)).toEqual(role==='ADMIN'?['ID', 'Leistung', 'Beschreibung', 'Einheit', 'Preis', 'Aktion']:['ID', 'Leistung', 'Beschreibung', 'Einheit', 'Preis']);
    expect(root().querySelector('td.job-id')!.textContent!.trim()).toBe(String(TEST_JOB.id));
    expect(root().querySelector('td.job-id a')).toBeNull();
    expect(!!root().querySelector('td.job-actions .edit-job')).toBe(role==='ADMIN');
    expect(root().querySelector('form')).toBeNull();
    expect(!!root().querySelector('a[href="/jobs/create"]')).toBe(role==='ADMIN');
    http.expectNone(req => req.url === '/api/jobs');
  });
  it.each<UserRole | null>(['CUSTOMER', null])('should deny the list and handler without requests for %s', role => {
    user.set(role === null ? null : { ...TEST_CURRENT_USER, role }); render();
    fixture.componentInstance.loadJobs();
    http.expectNone(() => true);
    expect(root().querySelector('[role="alert"]')!.textContent).toContain('Keine Berechtigung');
    expect(root().querySelector('.refresh-button')).toBeNull();
  });
  it('should show loading and prevent duplicate refresh requests', () => {
    render(); const pending = request();
    expect(root().getAttribute('aria-busy')).toBeNull();
    expect(root().querySelector('section')!.getAttribute('aria-busy')).toBe('true');
    expect(root().querySelector('[role="status"]')!.textContent).toContain('werden geladen');
    expect(root().querySelector<HTMLButtonElement>('.refresh-button')!.disabled).toBe(true);
    expect(root().querySelector('.refresh-button')?.getAttribute('aria-label')).toBe('Aktualisieren');
    expect(root().querySelector('.refresh-button svg')).not.toBeNull();
    expect(root().querySelector('.refresh-button')?.textContent?.trim()).toBe('');
    fixture.componentInstance.loadJobs(); http.expectNone(() => true);
    pending.flush({ data: [] }); render();
  });
  it('should display all jobs, units and decimal server prices including zero', () => {
    render(); request().flush({ data: [TEST_JOB, TEST_KG_JOB, { ...TEST_JOB, id: 14, name: 'Free service', unitPrice: 0 }] }); render();
    const rows = Array.from(root().querySelectorAll('tbody tr'));
    expect(rows).toHaveLength(3);
    expect(rows[1].textContent).toContain('kg');
    expect(rows[1].textContent).toContain('1.250,50 f');
    expect(rows[2].textContent).toContain('0,00 f');
    expect(root().querySelector('.job-count')!.textContent).toContain('3 Leistungen');
  });
  it('should render description text safely rather than as markup', () => {
    render(); request().flush({ data: [{ ...TEST_JOB, description: '<img src=x onerror=alert(1)>' }] }); render();
    expect(root().querySelector('tbody img[onerror]')).toBeNull();
    expect(root().querySelector('tbody img[src="x"]')).toBeNull();
    expect(root().querySelector('tbody')!.textContent).toContain('<img');
  });
  it('should display an empty state without a table', () => {
    render(); request().flush({ data: [] }); render();
    expect(root().querySelector('.empty-state')!.textContent).toContain('Keine Leistungen vorhanden');
    expect(root().querySelector('table')).toBeNull();
  });
  it.each([
    [0, 'Keine Verbindung'], [401, 'Sitzung ist abgelaufen'], [403, 'Keine Berechtigung'],
    [404, 'Leistungen konnten nicht geladen werden'], [500, 'Leistungen konnten nicht geladen werden']
  ] as const)('should display an error for HTTP %s without automatic retry', (status, message) => {
    render(); const pending = request();
    if (status === 0) pending.error(new ProgressEvent('error'));
    else pending.flush({}, { status, statusText: 'Error' });
    render();
    expect(root().querySelector('[role="alert"]')!.textContent).toContain(message);
    expect(root().querySelector('table')).toBeNull();
    http.expectNone(() => true);
  });
  it('should recover through the retry button and refresh loaded data', () => {
    render(); request().flush({}, { status: 500, statusText: 'Error' }); render();
    root().querySelector<HTMLButtonElement>('.retry-button')!.click(); render();
    request().flush({ data: [TEST_JOB] }); render();
    expect(root().querySelector('.error-state')).toBeNull();
    root().querySelector<HTMLButtonElement>('.refresh-button')!.click(); render();
    expect(root().querySelector('table')).toBeNull();
    request().flush({ data: [{ ...TEST_JOB, name: 'Updated service' }] }); render();
    expect(root().querySelector('tbody')!.textContent).toContain('Updated service');
  });
  it('should cancel the request on destroy', () => {
    render(); const pending = request(); fixture.destroy(); expect(pending.cancelled).toBe(true);
  });
  it('should hide loaded data immediately when identity changes and reload for the new session', () => {
    render(); request().flush({ data: [TEST_JOB] }); render();
    version++; user.set({ ...TEST_CURRENT_USER, accountId: 99 });
    expect(fixture.componentInstance.jobs()).toEqual([]);
    render(); request().flush({ data: [] }); render();
    expect(root().querySelector('.empty-state')).not.toBeNull();
  });
  it('should hide data and cancel requests when permission is lost', () => {
    render(); const pending = request();
    user.set({ ...TEST_CURRENT_USER, role: 'CUSTOMER' });
    expect(fixture.componentInstance.jobs()).toEqual([]);
    render(); expect(pending.cancelled).toBe(true);
    http.expectNone(() => true);
  });
  it.each([false, true])('should discard a stale response before cancellation runs (error: %s)', error => {
    render(); const old = request(); version++; user.set({ ...TEST_CURRENT_USER, accountId: 99 });
    if (error) old.flush({}, { status: 500, statusText: 'Error' });
    else old.flush({ data: [TEST_JOB] });
    expect(fixture.componentInstance.jobs()).toEqual([]);
    expect(fixture.componentInstance.errorMessage()).toBeNull();
    render(); request().flush({ data: [] }); render();
  });
  it('should hide loaded jobs immediately after logout', () => {
    render(); request().flush({ data: [TEST_JOB] }); render();
    version++; user.set(null);
    expect(fixture.componentInstance.jobs()).toEqual([]);
    render(); expect(root().querySelector('table')).toBeNull();
    http.expectNone(() => true);
  });

  function openEditor() {render();request().flush({data:[{...TEST_JOB,illustrationKey:'GENERAL'}]});render();root().querySelector<HTMLButtonElement>('.assign-image')!.click();render();}
  function choose(key='SHIRT') {const select=root().querySelector<HTMLSelectElement>('#illustrationKey')!;select.value=key;select.dispatchEvent(new Event('change',{bubbles:true}));render();}
  it.each<UserRole>(['MANAGER','EMPLOYEE','ACCOUNTING'])('should hide image assignment and reject handlers for %s', role => {
    user.set({...TEST_CURRENT_USER,role});render();request().flush({data:[TEST_JOB]});render();
    expect(root().querySelector('.assign-image')).toBeNull();fixture.componentInstance.openImageEditor(fixture.componentInstance.jobs()[0]);fixture.componentInstance.saveImage();http.expectNone(()=>true);
  });
  it('should preview and cancel image assignment without writing', () => {
    openEditor();choose();expect(root().querySelector<HTMLImageElement>('.image-editor img')!.getAttribute('src')).toContain('shirt.webp');
    root().querySelector<HTMLButtonElement>('.cancel-image')!.click();render();expect(root().querySelector('.image-editor')).toBeNull();http.expectNone(()=>true);
  });
  it('should PATCH only the key once and reload confirmed server data', () => {
    openEditor();choose();root().querySelector<HTMLButtonElement>('.save-image')!.click();render();
    const patch=http.expectOne('/api/jobs/'+TEST_JOB.id+'/illustration');expect(patch.request.method).toBe('PATCH');expect(patch.request.body).toEqual({illustrationKey:'SHIRT'});
    fixture.componentInstance.saveImage();fixture.componentInstance.loadJobs();http.expectNone(()=>true);
    expect(root().querySelector<HTMLButtonElement>('.refresh-button')!.disabled).toBe(true);
    patch.flush({data:{...TEST_JOB,illustrationKey:'SHIRT'}});render();
    expect(root().querySelector('table')).toBeNull();request().flush({data:[{...TEST_JOB,illustrationKey:'SHIRT'}]});render();
    expect(root().querySelector<HTMLImageElement>('tbody img')!.getAttribute('src')).toContain('shirt.webp');expect(root().textContent).toContain('Bildzuordnung gespeichert');
  });
  it('should reject unchanged or unrecognized keys without requests', () => {
    openEditor();fixture.componentInstance.saveImage();fixture.componentInstance.chooseImage('https://invalid.example/x');fixture.componentInstance.saveImage();http.expectNone(()=>true);
  });
  it.each([0,500])('should not retry an uncertain image write after HTTP %s', status => {
    openEditor();choose();fixture.componentInstance.saveImage();const patch=http.expectOne('/api/jobs/'+TEST_JOB.id+'/illustration');
    if(status===0)patch.error(new ProgressEvent('error'));else patch.flush({}, {status,statusText:'Error'});render();
    expect(root().querySelector('.image-editor [role=alert]')!.textContent).toContain('nicht bestätigt');fixture.componentInstance.saveImage();http.expectNone(()=>true);
    vi.spyOn(ConfirmationService.prototype, 'confirm').mockReturnValue(confirmationResult(true));fixture.componentInstance.loadJobs();request().flush({data:[TEST_JOB]});render();
  });
  it('should keep a rejected editor and never logout on HTTP 403', () => {
    openEditor();choose();fixture.componentInstance.saveImage();http.expectOne('/api/jobs/'+TEST_JOB.id+'/illustration').flush({}, {status:403,statusText:'Forbidden'});render();
    expect(root().querySelector('.image-editor [role=alert]')).not.toBeNull();expect(user()).not.toBeNull();http.expectNone(()=>true);
  });
  it('should discard late mutation responses after an identity change', () => {
    openEditor();choose();fixture.componentInstance.saveImage();const patch=http.expectOne('/api/jobs/'+TEST_JOB.id+'/illustration');
    version++;user.set({...TEST_CURRENT_USER,accountId:99});patch.flush({data:{...TEST_JOB,illustrationKey:'SHIRT'}});expect(fixture.componentInstance.imageNotice()).toBeNull();render();request().flush({data:[]});render();expect(root().querySelector('.image-editor')).toBeNull();
  });
  it('should distinguish confirmed write success from a failed list refresh', () => {
    openEditor();choose();fixture.componentInstance.saveImage();http.expectOne('/api/jobs/'+TEST_JOB.id+'/illustration').flush({data:{...TEST_JOB,illustrationKey:'SHIRT'}});render();
    request().flush({}, {status:500,statusText:'Error'});render();expect(root().textContent).toContain('Bildzuordnung gespeichert');expect(root().querySelector('.error-state')).not.toBeNull();
  });
  it('should confirm dirty image navigation but never trap logout', () => {
    openEditor();expect(readLeave(fixture.componentInstance.canLeave())).toBe(true);choose();vi.spyOn(ConfirmationService.prototype, 'confirm').mockReturnValue(confirmationResult(false));expect(readLeave(fixture.componentInstance.canLeave())).toBe(false);
    version++;user.set(null);expect(readLeave(fixture.componentInstance.canLeave())).toBe(true);render();
  });
  it('should reject unsafe job IDs before opening an editor', () => {
    render();request().flush({data:[{...TEST_JOB,id:0}]});render();fixture.componentInstance.openImageEditor(fixture.componentInstance.jobs()[0]);expect(fixture.componentInstance.imageEditor()).toBeNull();http.expectNone(()=>true);
  });
  it('should reject an unrelated mutation acknowledgement without refreshing or retrying', () => {
    openEditor();choose();fixture.componentInstance.saveImage();http.expectOne('/api/jobs/'+TEST_JOB.id+'/illustration').flush({data:{...TEST_JOB,id:999,illustrationKey:'SHIRT'}});render();
    expect(root().querySelector('.image-editor [role=alert]')!.textContent).toContain('nicht zugeordnet');fixture.componentInstance.saveImage();http.expectNone(()=>true);
  });
  it('filters services by description and restores the complete catalogue',()=>{
    render();request().flush({data:[{...TEST_JOB,name:'Hemd',description:'Iron shirt'},{...TEST_KG_JOB,name:'Wäsche',description:'Laundry by weight'}]});render();
    fixture.componentInstance.query.set('LAUNDRY');render();
    expect(fixture.componentInstance.filteredJobs().map(j=>j.name)).toEqual(['Wäsche']);
    fixture.componentInstance.query.set('');render();
    expect(fixture.componentInstance.filteredJobs().length).toBe(2);http.expectNone(()=>true);
  });

});
