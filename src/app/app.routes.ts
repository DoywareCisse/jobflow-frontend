import { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';

import { Dashboard } from './features/dashboard/dashboard/dashboard';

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
        component: Dashboard
      }

    ]
  },

  {
    path: '**',
    redirectTo: ''
  }

];