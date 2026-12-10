import { UserRole } from '../../../core/auth/auth.models';

export type AccountStatus = 'PENDING' | 'ACTIVE' | 'BLOCKED' | 'DISABLED';
export interface AccountResponse {
  id: number;
  loginPhone: string;
  role: UserRole;
  accountStatus: AccountStatus;
  employeeId: number | null;
  employeeFirstName: string | null;
  employeeLastName: string | null;
  employmentStatus: 'ACTIVE' | 'INACTIVE' | null;
  employeeArchived: boolean;
  loginEnabled: boolean;
}

export interface AccountCandidate { id: number; firstName: string; lastName: string; phone: string; }
export interface AccountCreateRequest { employeeId: number; role: 'EMPLOYEE' | 'MANAGER'; password: string; }
export interface AccountCreatedResponse {
  id: number; loginPhone: string; role: 'EMPLOYEE' | 'MANAGER'; accountType: 'EMPLOYEE';
  accountStatus: 'ACTIVE'; employeeId: number; employeeFirstName: string; employeeLastName: string;
  customerId: null; customerFirstName: null; customerLastName: null;
}
