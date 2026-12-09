
import { Routes } from '@angular/router';

import { roleGuard } from '../../core/auth/role-guard';

import {
  ACCESS_POLICY
} from '../../core/auth/access-policy';


export const employeeRoutes: Routes = [

  {
    path: '',
    pathMatch: 'full',

    loadComponent: () =>
      import(
        './pages/employee-list/employee-list'
      ).then(m => m.EmployeeList)
  },

  {
    path: 'create',

    canActivate: [roleGuard],

    data: {
      roles: ACCESS_POLICY.employeeManagement
    },

    loadComponent: () =>
      import(
        './pages/employee-create/employee-create'
      ).then(m => m.EmployeeCreate)
  },

  {
    path: ':id/edit',
    canActivate: [roleGuard],
    data: {
      roles: ACCESS_POLICY.employeeManagement
    },
    loadComponent: () =>
      import('./pages/employee-edit/employee-edit')
        .then(m => m.EmployeeEdit)
  }
];
