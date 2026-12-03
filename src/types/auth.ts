import type { UserRole } from "./order";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthTokenResponse {
  user: AuthUser;
  token: string;
}

export interface AuthMeResponse {
  authEnabled: boolean;
  user: AuthUser | null;
}
