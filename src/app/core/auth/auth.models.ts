export interface LoginRequest {
  loginPhone: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export type AccountType = 'EMPLOYEE' | 'CUSTOMER';

export type UserRole =
  | 'ADMIN'
  | 'MANAGER'
  | 'ACCOUNTING'
  | 'EMPLOYEE'
  | 'CUSTOMER';

  export interface CurrentUser {
  accountId: number;
  employeeId: number | null;
  customerId: number | null;
  accountType: AccountType;
  firstName: string;
  lastName: string;
  role: UserRole;
  permissions: string[];
}

export interface CurrentUser {
  accountId: number;
  employeeId: number | null;
  customerId: number | null;
  accountType: AccountType;
  firstName: string;
  lastName: string;
  role: UserRole;
  permissions: string[];
}
export interface CustomerLoginRequest {loginPhone:string;invoiceNumber:string;}
