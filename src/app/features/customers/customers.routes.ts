import { Routes } from '@angular/router';

export const customerRoutes: Routes = [{
  path: '',
  pathMatch: 'full',
  loadComponent: () => import('./pages/customer-list/customer-list').then(m => m.CustomerList)
}];
