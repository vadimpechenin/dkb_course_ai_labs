export type UserRole = "ADMIN" | "TEACHER" | "STUDENT";

export interface User {
  id: string;
  username: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface UserCreate {
  username: string;
  full_name: string;
  role: UserRole;
  password: string;
  is_active: boolean;
}

export interface UserUpdate {
  username?: string;
  full_name?: string;
  role?: UserRole;
  password?: string;
  is_active?: boolean;
}
