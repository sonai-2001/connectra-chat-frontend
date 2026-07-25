/**
 * TypeScript types for the Auth API.
 *
 * These mirror the backend API contract exactly —
 * both request payloads and response shapes are typed here.
 */

// ─── Request Types ─────────────────────────────────────────────────────────────

export interface RegisterPayload {
  name: string;
  username: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

// ─── Response Types ────────────────────────────────────────────────────────────

/** The user object returned by the backend (never includes password). */
export interface AuthUser {
  _id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  bio: string;
  friendsCount?: number;
  createdAt: string;
}

/** Shape of every API response from the backend. */
export interface ApiResponse<T = void> {
  success: boolean;
  message: string;
  data: T;
}

/** Response shape for register / login / getMe */
export type AuthResponse = ApiResponse<AuthUser>;
