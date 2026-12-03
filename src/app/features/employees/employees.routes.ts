import { Routes } from '@angular/router';

export const employeeRoutes: Routes = [

  {
    path: '',
    loadComponent: () =>
      import('./pages/employee-list/employee-list')
        .then(m => m.EmployeeList)
  }

];