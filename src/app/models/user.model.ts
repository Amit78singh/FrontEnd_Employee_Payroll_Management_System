export interface User {
  email: string;
  roles: string[];
  expiresAtUtc: string;
  employeeId?: number;
}

export interface AuthResponse {
  token: string;
  expiresAtUtc: string;
  email: string;
  roles: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  employeeId: string;
  role: string;
  firstName?: string;
  lastName?: string;
}
