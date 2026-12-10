import { UserRole } from './auth.models';

export const ACCESS_POLICY = {

  employees: [
    'ADMIN',
    'MANAGER',
    'EMPLOYEE'
  ],

  customers: ['ADMIN', 'MANAGER', 'EMPLOYEE'],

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