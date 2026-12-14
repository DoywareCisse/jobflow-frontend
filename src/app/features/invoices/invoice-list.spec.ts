import { ComponentFixture,TestBed } from '@angular/core/testing';
import { computed,signal } from '@angular/core';
import { ActivatedRoute,convertToParamMap,provideRouter,Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController,provideHttpClientTesting } from '@angular/common/http/testing';
import { BehaviorSubject } from 'rxjs';
import { afterEach,beforeEach,describe,expect,it,vi } from 'vitest';
import { InvoiceListPage } from './invoice-list';
import { invoicePageFixture } from './invoice.fixtures';
import { validInvoicePage } from './invoice.service';
import { AuthService } from '../../core/auth/auth.service';
import { CurrentUser,UserRole } from '../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../core/auth/testing/auth.fixtures';
describe('InvoiceListPage',()=>{
 let fixture:ComponentFixture<InvoiceListPage>,http:HttpTestingController,params:BehaviorSubject<ReturnType<typeof convertToParamMap>>;
 let version=1;const user=signal<CurrentUser|null>(null);const auth={currentUser:user.asReadonly(),role:computed(()=>user()?.role??null),isAuthenticated:computed(()=>!!user()),getSessionVersion:()=>version};
 beforeEach(()=>{version=1;user.set({...TEST_CURRENT_USER});params=new BehaviorSubject(convertToParamMap({}));TestBed.configureTestingModule({imports:[InvoiceListPage],providers:[provideRouter([]),provideHttpClient(),provideHttpClientTesting(),{provide:AuthService,useValue:auth},{provide:ActivatedRoute,useValue:{queryParamMap:params}}]});http=TestBed.inject(HttpTestingController);fixture=TestBed.createComponent(InvoiceListPage);});
 afterEach(()=>{try{fixture.destroy();http.verify();}finally{vi.restoreAllMocks();TestBed.resetTestingModule();}});
 const render=()=>{fixture.detectChanges();TestBed.tick();fixture.detectChanges();};const root=():HTMLElement=>fixture.nativeElement;
 function request(page=0){const req=http.expectOne('/api/invoices?page='+page+'&size=10');expect(req.request.method).toBe('GET');return req;}
 it('should show ten invoices, page totals and detail links with a list return page',()=>{render();request().flush({data:invoicePageFixture()});render();expect(root().querySelectorAll('tbody tr')).toHaveLength(10);expect(root().textContent).toContain('12 Rechnungen');expect(root().querySelector('a.invoice-link')!.getAttribute('href')).toBe('/invoices/801?listPage=0');expect(root().querySelector<HTMLButtonElement>('.previous-page')!.disabled).toBe(true);http.expectNone(()=>true);});
 it('should navigate deliberately through page controls',()=>{render();request().flush({data:invoicePageFixture()});render();const navigate=vi.spyOn(TestBed.inject(Router),'navigate').mockResolvedValue(true);root().querySelector<HTMLButtonElement>('.next-page')!.click();expect(navigate).toHaveBeenCalledWith(['/invoices'],{queryParams:{page:1}});fixture.componentInstance.changePage(-1);fixture.componentInstance.changePage(2);expect(navigate).toHaveBeenCalledTimes(1);});
 it('should load URL pages and cancel a superseded request without showing its data',()=>{render();const old=request();params.next(convertToParamMap({page:'1'}));render();expect(old.cancelled).toBe(true);request(1).flush({data:invoicePageFixture(1)});render();expect(root().querySelectorAll('tbody tr')).toHaveLength(2);expect(root().querySelector<HTMLButtonElement>('.next-page')!.disabled).toBe(true);});
 it.each(['-1','1.2','1e2','abc','2147483648'])('should reject invalid page %s without HTTP',page=>{params.next(convertToParamMap({page}));render();expect(root().textContent).toContain('Ungültige Seitennummer');http.expectNone(()=>true);});
 it.each([0,2])('should distinguish empty page %s from an empty database',page=>{params.next(convertToParamMap(page?{page:String(page)}:{}));render();request(page).flush({data:invoicePageFixture(page,page?12:0)});render();expect(root().textContent).toContain(page?'Diese Seite enthält keine Rechnungen':'Keine Rechnungen vorhanden');expect(root().querySelector('tbody')).toBeNull();});
 it.each([403,500])('should handle HTTP %s without silently retrying',status=>{render();request().flush({}, {status,statusText:'Failure'});render();expect(root().querySelector('table')).toBeNull();expect(!!root().querySelector('.retry-list')).toBe(status===500);http.expectNone(()=>true);if(status===500){root().querySelector<HTMLButtonElement>('.retry-list')!.click();render();request().flush({data:invoicePageFixture()});render();}});
 it('should reject page or row ownership mismatches and allow deliberate reload',()=>{render();request().flush({data:invoicePageFixture(1)});render();expect(root().querySelector('table')).toBeNull();http.expectNone(()=>true);});
 it('should hide old rows immediately when identity changes',()=>{render();request().flush({data:invoicePageFixture()});render();version++;user.set({...TEST_CURRENT_USER,accountId:99});expect(fixture.componentInstance.page()).toBeNull();render();request().flush({data:invoicePageFixture(0,0)});render();});
 it('should cancel loading on logout and avoid any retry',()=>{render();const pending=request();version++;user.set(null);expect(fixture.componentInstance.page()).toBeNull();render();expect(pending.cancelled).toBe(true);fixture.componentInstance.retry();http.expectNone(()=>true);});
 it.each<UserRole>(['EMPLOYEE','ACCOUNTING','CUSTOMER'])('should deny reads for %s',role=>{user.set({...TEST_CURRENT_USER,role});render();expect(root().textContent).toContain('Keine Berechtigung');http.expectNone(()=>true);});
 it('should cancel loading when destroyed',()=>{render();const pending=request();fixture.destroy();expect(pending.cancelled).toBe(true);});
});
describe('Invoice page contract',()=>{
 it('should accept populated and empty Spring pages',()=>{expect(validInvoicePage(invoicePageFixture(),0,10)).toBe(true);expect(validInvoicePage(invoicePageFixture(2),2,10)).toBe(true);});
 it.each(['duplicate','row','count','total','last'] as const)('should reject malformed %s pages',field=>{const page=invoicePageFixture();switch(field){case'duplicate':page.content[1].id=page.content[0].id;break;case'row':page.content[0].balance=-1;break;case'count':page.numberOfElements=1;break;case'total':page.totalPages=99;break;case'last':page.last=true;break;}expect(validInvoicePage(page,0,10)).toBe(false);});
});
