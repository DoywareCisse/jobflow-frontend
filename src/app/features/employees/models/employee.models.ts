export type EmploymentStatus =
  | 'ACTIVE'
  | 'INACTIVE';

  export interface EmployeeResponse {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
}

export interface EmployeeDetailResponse
  extends EmployeeResponse {

  email: string | null;

  jobTitle: string | null;

  employmentStatus: EmploymentStatus;
}

export interface EmployeeCreateRequest {
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  jobTitle: string | null;
}

export interface EmployeeUpdateRequest {
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  jobTitle: string | null;
}

export interface EmploymentStatusUpdateRequest {
  employmentStatus: EmploymentStatus;
}
