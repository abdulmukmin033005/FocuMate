export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthUser {
  id: number | string;
  name?: string;
  email: string;
}

export interface AuthResponse {
  access_token?: string;
  token_type?: string;
  message?: string;
  msg?: string;
  error_description?: string;
  user: AuthUser;
}