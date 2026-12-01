export interface LoginRequest {
  loginPhone: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}