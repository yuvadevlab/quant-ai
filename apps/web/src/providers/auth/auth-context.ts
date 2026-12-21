/**
 * @file apps/web/src/providers/auth/auth-context.ts
 * @description Auth context shape and user profile contract for QuantAI.
 */

import { createContext } from "react";

export interface AuthUser {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role?: string;
}

export interface AuthContextValue {
  readonly token: string | null;
  readonly user: AuthUser | null;
  readonly isAuthenticated: boolean;
  readonly signInWithPortal: () => void;
  readonly logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
