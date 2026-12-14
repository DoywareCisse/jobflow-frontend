import {
  Component,
  computed,
  inject
} from '@angular/core';

import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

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
    RouterLinkActive
  ],

  templateUrl: './application-layout.html',
  styleUrl: './application-layout.scss'
})
export class ApplicationLayout {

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

  readonly canAcceptAssignments = computed(() => this.authService.isAuthenticated() &&
    hasAllowedRole(this.role(), ACCESS_POLICY.assignmentIntake));

  readonly canViewInvoices = computed(() => this.authService.isAuthenticated() &&
    hasAllowedRole(this.role(), ACCESS_POLICY.invoices));

  readonly canViewJobs = computed(() => this.authService.isAuthenticated() &&
    hasAllowedRole(this.role(), ACCESS_POLICY.jobs));

  readonly canViewCustomers = computed(() => this.authService.isAuthenticated() &&
    hasAllowedRole(this.role(), ACCESS_POLICY.customers));

  readonly canViewAccounts = computed(() =>

    this.authService.isAuthenticated() &&

    hasAllowedRole(
      this.role(),
      ACCESS_POLICY.accounts
    )
  );

  logout(): void {

    this.authService.logout();
  }
}