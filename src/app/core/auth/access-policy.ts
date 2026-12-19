import { UserRole } from './auth.models';

export const ACCESS_POLICY = {
  finance: ['ADMIN'],

  employees: [
    'ADMIN',
    'MANAGER',
    'EMPLOYEE'
  ],

  workflowRead: ['ADMIN','MANAGER','EMPLOYEE','ACCOUNTING'],
  customerPortal: ['CUSTOMER'],
  archiveManagement: ['ADMIN'],

  customers: ['ADMIN', 'MANAGER', 'EMPLOYEE'],
  customerManagement: ['ADMIN', 'MANAGER'],

  jobs: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'ACCOUNTING'],

  invoices: ['ADMIN', 'MANAGER'],
  invoiceDocuments: ['ADMIN', 'MANAGER', 'ACCOUNTING'],
  customerNotifications: ['ADMIN', 'MANAGER', 'EMPLOYEE'],

  assignmentIntake: ['ADMIN', 'MANAGER'],
  assignmentManagement: ['ADMIN'],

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