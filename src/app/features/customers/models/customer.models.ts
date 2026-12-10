// Match CustomerResponseDto exactly: the backend uses lastname, not lastName.
export interface CustomerResponse {
  id: number;
  firstName: string;
  lastname: string;
  email: string | null;
  phone: string;
  address: string | null;
}
