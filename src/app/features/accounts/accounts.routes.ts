import { Routes } from '@angular/router';

export const accountRoutes: Routes = [
  { path: 'create', loadComponent: () => import('./pages/account-create/account-create').then(m => m.AccountCreate) },

  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./pages/account-list/account-list')
        .then(m => m.AccountList)
  }

];