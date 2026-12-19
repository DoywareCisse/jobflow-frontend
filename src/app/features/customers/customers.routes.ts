import { inject } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { Routes } from '@angular/router';

export const customerRoutes: Routes = [{
  path: '',
  resolve:{translations:()=>inject(I18nService).loadDocuments()},
  pathMatch: 'full',
  loadComponent: () => import('./pages/customer-list/customer-list').then(m => m.CustomerList)
}];
