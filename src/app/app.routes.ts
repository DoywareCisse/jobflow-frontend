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
        path: 'invoices',
        canActivate: [roleGuard],
        data: {roles: ACCESS_POLICY.invoices},
        loadComponent: () => import('./features/invoices/invoice-list').then(m => m.InvoiceListPage)
      },

      {
        path: 'invoices/:id',
        canDeactivate: [(component: {canLeave(): boolean}) => component.canLeave()],
        canActivate: [roleGuard],
        data: {roles: ACCESS_POLICY.invoices},
        loadComponent: () => import('./features/invoices/invoice-detail').then(m => m.InvoiceDetailPage)
      },

      {
        path: 'assignments/create',
        canActivate: [roleGuard],
        canDeactivate: [(component: {canLeave(): boolean}) => component.canLeave()],
        data: { roles: ACCESS_POLICY.assignmentIntake },
        loadComponent: () => import('./features/assignments/pages/assignment-intake/assignment-intake').then(m => m.AssignmentIntake)
      },

      {
        path: 'jobs',
        canActivate: [roleGuard],
        canDeactivate: [(component: {canLeave(): boolean}) => component.canLeave()],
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