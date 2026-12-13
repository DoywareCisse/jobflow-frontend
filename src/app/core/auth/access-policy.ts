import { UserRole } from './auth.models';

export const ACCESS_POLICY = {

  employees: [
    'ADMIN',
    'MANAGER',
    'EMPLOYEE'
  ],

  customers: ['ADMIN', 'MANAGER', 'EMPLOYEE'],

  jobs: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'ACCOUNTING'],

  invoices: ['ADMIN', 'MANAGER'],

  assignmentIntake: ['ADMIN', 'MANAGER'],

  jobManagement: ['ADMIN'],

  accounts: [
    'ADMIN'
  ],

  employeeManagement: [
    'ADMIN'
  ]

} as const satisfies Record<
  string,
  readonly UserRole[]
>;

export function hasAllowedRole(role: UserRole | null, allowedRoles: readonly UserRole[]): boolean {
  return role !== null && allowedRoles.includes(role);
}