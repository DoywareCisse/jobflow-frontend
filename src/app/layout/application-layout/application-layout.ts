import { I18nService } from '../../core/i18n/i18n.service';
import { LanguagePicker } from '../../core/i18n/language-picker';
import type { TranslationKey } from '../../core/i18n/de';
import { AppIcon, IconName } from '../../shared/ui/app-icon';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  Component,
  computed,
  inject, signal, ElementRef
} from '@angular/core';

import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive, Router, NavigationEnd, NavigationSkipped
} from '@angular/router';

import { SessionLifecycleService } from '../../core/auth/session-lifecycle.service';

import { AuthService } from '../../core/auth/auth.service';

import {
  ACCESS_POLICY,
  hasAllowedRole
} from '../../core/auth/access-policy';

@Component({
  selector: 'app-application-layout',

  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive, AppIcon, LanguagePicker
  ],

  templateUrl: './application-layout.html',
  styleUrl: './application-layout.scss'
})
export class ApplicationLayout {
 readonly i18n=inject(I18nService);

  private readonly router=inject(Router);
  private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
  readonly menuOpen=signal(false);
  private readonly contentPath=signal(this.router.url);
  readonly contentLanguage=computed(()=>/^\/(?:dashboard|jobs(?:\/create|\/\d+\/edit)?|assignments(?:\/create|\/\d+)?|invoices(?:\/\d+)?|employees(?:\/create|\/\d+\/edit)?|accounts(?:\/create|\/\d+\/permissions)?|customers(?:\/\d+)?|archive|finance(?:\/(?:expenses(?:\/create|\/\d+)?|recurring-costs(?:\/create|\/\d+(?:\/periods\/\d{4}-\d{2})?)?))?|portal(?:\/profile|\/invoices\/\d+)?)$/.test(this.contentPath().split(/[?#]/)[0])?this.i18n.renderedLanguage():'de');
  readonly roleLabel=computed(()=>this.i18n.text(('role.'+(this.role()??'EMPLOYEE')) as TranslationKey));
  readonly roleIcon=computed<IconName>(()=>this.role()==='ADMIN'?'shield':this.role()==='MANAGER'?'manager':'person');
  constructor(){this.router.events.pipe(takeUntilDestroyed()).subscribe(event=>{if(event instanceof NavigationEnd)this.contentPath.set(event.urlAfterRedirects);if((event instanceof NavigationEnd||event instanceof NavigationSkipped)&&this.menuOpen()){this.closeMenu();this.host.nativeElement.querySelector<HTMLElement>('.content')?.focus({preventScroll:true});}});}
  toggleMenu(){this.menuOpen.update(open=>!open);}
  closeMenu(returnFocus=false){if(!this.menuOpen())return;this.menuOpen.set(false);if(returnFocus)this.host.nativeElement.querySelector<HTMLButtonElement>('.menu-toggle')?.focus();}

  readonly session = inject(SessionLifecycleService);

  private readonly authService =
    inject(AuthService);

  readonly currentUser =
    this.authService.currentUser;

  readonly role =
    this.authService.role;

  readonly fullName = computed(() => {

    const user = this.currentUser();

    return user
      ? `${user.firstName} ${user.lastName}`
      : '';
  });

  readonly canViewEmployees = computed(() =>

    this.authService.isAuthenticated() &&

    hasAllowedRole(
      this.role(),
      ACCESS_POLICY.employees
    )
  );

  readonly customer=computed(()=>this.authService.isAuthenticated()&&this.role()==='CUSTOMER');
  readonly canViewArchive=computed(()=>this.authService.isAuthenticated()&&hasAllowedRole(this.role(),ACCESS_POLICY.customers));
  readonly canAcceptAssignments = computed(() => this.authService.isAuthenticated() &&
    hasAllowedRole(this.role(), ACCESS_POLICY.assignmentIntake));

  readonly canViewInvoices = computed(() => this.authService.isAuthenticated() &&
    hasAllowedRole(this.role(), ACCESS_POLICY.workflowRead));

  readonly canViewJobs = computed(() => this.authService.isAuthenticated() &&
    hasAllowedRole(this.role(), ACCESS_POLICY.jobs));

  readonly canViewCustomers = computed(() => this.authService.isAuthenticated() &&
    hasAllowedRole(this.role(), ACCESS_POLICY.customers));

  readonly canViewFinance=computed(()=>this.authService.isAuthenticated()&&hasAllowedRole(this.role(),ACCESS_POLICY.finance));

  readonly canViewAccounts = computed(() =>

    this.authService.isAuthenticated() &&

    hasAllowedRole(
      this.role(),
      ACCESS_POLICY.accounts
    )
  );

  logout(): void {

    this.session.signOut();
  }
}