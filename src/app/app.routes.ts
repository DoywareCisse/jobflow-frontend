import { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';

import { ApplicationLayout } from './layout/application-layout/application-layout';

import { authGuard } from './core/auth/auth-guard';

import { guestGuard } from './core/auth/guest-guard';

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
        loadChildren: () =>
          import('./features/employees/employees.routes')
            .then(m => m.employeeRoutes)
      },

      {
        path: 'accounts',
        loadChildren: () =>
          import('./features/accounts/accounts.routes')
            .then(m => m.accountRoutes)
      }

    ]
  },

  /*{
    path: '**',
    redirectTo: ''
  }*/

];