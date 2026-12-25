import { LeaveDecision } from './shared/ui/confirmation.service';
import { inject } from '@angular/core';
import { I18nService } from './core/i18n/i18n.service';
const expenseTranslations = {translations:() => inject(I18nService).loadExpenses()};
const recurringTranslations = {translations:() => {const i18n=inject(I18nService);return Promise.all([i18n.loadExpenses(),i18n.loadRecurring()]);}};
const documentTranslations = {translations:() => inject(I18nService).loadDocuments()};
import { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';

import {
  ApplicationLayout
} from './layout/application-layout/application-layout';

import { authGuard } from './core/auth/auth-guard';
import { guestGuard } from './core/auth/guest-guard';
import { roleGuard } from './core/auth/role-guard';

import {
  ACCESS_POLICY
} from './core/auth/access-policy';

export const routes: Routes = [
  {path:'kiosk',loadComponent:()=>import('./features/auth/kiosk').then(m=>m.Kiosk)},
  {path:'customer/login',canActivate:[guestGuard],loadComponent:()=>import('./features/portal/customer-login').then(m=>m.CustomerLogin)},


  {
    path: 'login',
    component: Login,
    canActivate: [guestGuard]
  },

  {
    path: '',
    component: ApplicationLayout,

    canActivate: [authGuard],
    canActivateChild: [authGuard],

    children: [
      {path:'finance/recurring-costs/create',resolve:recurringTranslations,canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.finance,create:true},loadComponent:()=>import('./features/finance/recurring-page').then(m=>m.RecurringPage)},
      {path:'finance/recurring-costs/:id/periods/:period',resolve:recurringTranslations,canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.finance},loadComponent:()=>import('./features/finance/recurring-page').then(m=>m.RecurringPage)},
      {path:'finance/recurring-costs/:id',resolve:recurringTranslations,canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.finance},loadComponent:()=>import('./features/finance/recurring-page').then(m=>m.RecurringPage)},
      {path:'finance/recurring-costs',resolve:recurringTranslations,canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.finance},loadComponent:()=>import('./features/finance/recurring-page').then(m=>m.RecurringPage)},
      {path:'finance/expenses/create',resolve:expenseTranslations,canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.finance,create:true},loadComponent:()=>import('./features/finance/expense-page').then(m=>m.ExpensePage)},
      {path:'finance/expenses/:id',resolve:expenseTranslations,canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.finance},loadComponent:()=>import('./features/finance/expense-page').then(m=>m.ExpensePage)},
      {path:'finance/expenses',resolve:expenseTranslations,canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.finance},loadComponent:()=>import('./features/finance/expense-page').then(m=>m.ExpensePage)},
      {path:'finance',canActivate:[roleGuard],data:{roles:ACCESS_POLICY.finance},resolve:documentTranslations,loadComponent:()=>import('./features/finance/finance-page').then(m=>m.FinancePage)},
      {path:'portal',resolve:documentTranslations,canActivate:[roleGuard],data:{roles:ACCESS_POLICY.customerPortal},loadComponent:()=>import('./features/portal/customer-portal').then(m=>m.CustomerPortal)},
      {path:'portal/profile',canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.customerPortal,self:true},loadComponent:()=>import('./features/workflow/customer-detail').then(m=>m.CustomerDetail)},
      {path:'portal/invoices/:id',resolve:documentTranslations,canActivate:[roleGuard],data:{roles:ACCESS_POLICY.customerPortal},loadComponent:()=>import('./features/portal/customer-invoice').then(m=>m.CustomerInvoice)},
      {path:'accounts/:id/permissions',resolve:documentTranslations,canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.accounts},loadComponent:()=>import('./features/workflow/account-permissions').then(m=>m.AccountPermissions)},
      {path:'jobs/create',canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.jobManagement,create:true},loadComponent:()=>import('./features/workflow/catalogue-editor').then(m=>m.CatalogueEditor)},
      {path:'jobs/:id/edit',canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.jobManagement},loadComponent:()=>import('./features/workflow/catalogue-editor').then(m=>m.CatalogueEditor)},
      {path:'assignments',resolve:documentTranslations,canActivate:[roleGuard],data:{roles:ACCESS_POLICY.workflowRead},loadComponent:()=>import('./features/workflow/order-list').then(m=>m.OrderList)},
      {path:'customers/:id',canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.customers},loadComponent:()=>import('./features/workflow/customer-detail').then(m=>m.CustomerDetail)},
      {path:'archive',resolve:documentTranslations,canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.customers},loadComponent:()=>import('./features/workflow/archive-page').then(m=>m.ArchivePage)},


      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },

      {
        path: 'dashboard',

        loadComponent: () =>
          import('./features/dashboard/dashboard/dashboard')
            .then(m => m.Dashboard)
      },

      {
        path: 'employees',

        canActivate: [roleGuard],

        data: {
          roles: ACCESS_POLICY.employees
        },

        loadChildren: () =>
          import('./features/employees/employees.routes')
            .then(m => m.employeeRoutes)
      },

      {
        path: 'invoices',resolve:documentTranslations,
        canActivate: [roleGuard],
        data: {roles: ACCESS_POLICY.workflowRead},
        loadComponent: () => import('./features/invoices/invoice-list').then(m => m.InvoiceListPage)
      },

      {
        path: 'invoices/:id',resolve:documentTranslations,
        canDeactivate: [(component: {canLeave(): LeaveDecision}) => component.canLeave()],
        canActivate: [roleGuard],
        data: {roles: ACCESS_POLICY.workflowRead},
        loadComponent: () => import('./features/invoices/invoice-detail').then(m => m.InvoiceDetailPage)
      },

      {
        path: 'assignments/create',
        canActivate: [roleGuard],
        canDeactivate: [(component: {canLeave(): LeaveDecision}) => component.canLeave()],
        data: { roles: ACCESS_POLICY.assignmentIntake },
        loadComponent: () => import('./features/assignments/pages/assignment-intake/assignment-intake').then(m => m.AssignmentIntake)
      },

      {path:'assignments/:id',resolve:documentTranslations,canActivate:[roleGuard],canDeactivate:[(c:{canLeave():LeaveDecision})=>c.canLeave()],data:{roles:ACCESS_POLICY.workflowRead},loadComponent:()=>import('./features/workflow/order-detail').then(m=>m.OrderDetail)},

      {
        path: 'jobs',
        canActivate: [roleGuard],
        canDeactivate: [(component: {canLeave(): LeaveDecision}) => component.canLeave()],
        data: { roles: ACCESS_POLICY.jobs },
        loadComponent: () => import('./features/jobs/pages/job-list/job-list').then(m => m.JobList)
      },

      {
        path: 'customers',
        canActivate: [roleGuard],
        data: { roles: ACCESS_POLICY.customers },
        loadChildren: () => import('./features/customers/customers.routes').then(m => m.customerRoutes)
      },

      {
        path: 'accounts',

       canActivate: [roleGuard],

        data: {
          roles: ACCESS_POLICY.accounts
        },

        loadChildren: () =>
          import('./features/accounts/accounts.routes')
            .then(m => m.accountRoutes)
      }
    ]
  },

  {
    path: '**',
    redirectTo: ''
  }
];
