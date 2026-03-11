/**
 * User & authentication models
 */

export interface User {
  id: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  createdAt: string;
  plan: 'free' | 'pro' | 'enterprise';
  resumeCount: number;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  displayName: string;
}

export interface TokenPayload {
  sub: string;
  email: string;
  displayName: string;
  iat: number;
  exp: number;
}
