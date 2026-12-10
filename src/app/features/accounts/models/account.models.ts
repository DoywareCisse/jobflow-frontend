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
