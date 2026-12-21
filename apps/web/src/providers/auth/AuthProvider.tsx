"use client";

/**
 * @file apps/web/src/providers/auth/AuthProvider.tsx
 * @description Client SSO session provider reading DevLab Portal JWT cookies/storage.
 */

import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DevLabAuthProvider } from "@yuva-devlab/auth-client";
import {
  APP_ID,
  AuthStorageKey,
  DEVLAB_PORTAL_API_URL,
  DEVLAB_PORTAL_ROUTES,
  DEVLAB_PORTAL_WEB_URL,
} from "@/lib/app-constants";
import {
  AuthContext,
  type AuthContextValue,
  type AuthUser,
} from "./auth-context";

function decodeJwtPayload(jwt: string): Record<string, unknown> | null {
  try {
    const parts = jwt.split(".");
    const payloadSegment = parts[1];
    if (parts.length !== 3 || !payloadSegment) return null;
    const base64 = payloadSegment.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function readCookieToken(): string | null {
  if (typeof document === "undefined") return null;
  const pattern = new RegExp(
    `(?:^|;\\s*)(?:${AuthStorageKey.ACCESS_TOKEN}|${AuthStorageKey.AUTH_TOKEN})=([^;]+)`,
  );
  const match = document.cookie.match(pattern);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

function extractUser(token: string): AuthUser | null {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.email !== "string") return null;
  return {
    id: String(payload.sub ?? payload.id ?? ""),
    email: payload.email,
    name:
      typeof payload.name === "string"
        ? payload.name
        : (payload.email.split("@")[0] ?? payload.email),
    role: typeof payload.role === "string" ? payload.role : undefined,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const stored =
      window.localStorage.getItem(AuthStorageKey.ACCESS_TOKEN) ??
      window.localStorage.getItem(AuthStorageKey.AUTH_TOKEN) ??
      readCookieToken();

    if (stored) {
      window.localStorage.setItem(AuthStorageKey.ACCESS_TOKEN, stored);
      setToken(stored);
      const parsed = extractUser(stored);
      if (parsed) {
        window.localStorage.setItem(
          AuthStorageKey.AUTH_USER,
          JSON.stringify(parsed),
        );
        setUser(parsed);
        return;
      }
    }

    const storedUser = window.localStorage.getItem(AuthStorageKey.AUTH_USER);
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser) as AuthUser);
      } catch {
        // Ignore malformed local cache
      }
    }
  }, []);

  const signInWithPortal = useCallback(() => {
    if (typeof window === "undefined") return;
    window.location.href = DEVLAB_PORTAL_ROUTES.LOGIN({
      redirectUrl: window.location.href,
    });
  }, []);

  const logout = useCallback(() => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(AuthStorageKey.ACCESS_TOKEN);
    window.localStorage.removeItem(AuthStorageKey.AUTH_TOKEN);
    window.localStorage.removeItem(AuthStorageKey.AUTH_USER);
    document.cookie = `${AuthStorageKey.ACCESS_TOKEN}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    document.cookie = `${AuthStorageKey.AUTH_TOKEN}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    setToken(null);
    setUser(null);
    window.location.href = DEVLAB_PORTAL_ROUTES.LOGIN({
      redirectUrl: window.location.origin,
      prompt: "login",
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      signInWithPortal,
      logout,
    }),
    [token, user, signInWithPortal, logout],
  );

  return (
    <DevLabAuthProvider
      appId={APP_ID}
      portalUrl={DEVLAB_PORTAL_WEB_URL}
      gatewayUrl={DEVLAB_PORTAL_API_URL}
    >
      <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    </DevLabAuthProvider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
