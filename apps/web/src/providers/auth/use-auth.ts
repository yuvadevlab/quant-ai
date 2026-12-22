"use client";

/**
 * @file apps/web/src/providers/auth/use-auth.ts
 * @description Consumer hook for QuantAI auth context.
 */

import { useContext } from "react";
import { AuthContext, type AuthContextValue } from "./auth-context";

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
