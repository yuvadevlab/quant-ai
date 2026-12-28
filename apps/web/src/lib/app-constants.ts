/**
 * @file apps/web/src/lib/app-constants.ts
 * @description Centralized app identity, DevLab Portal SSO URLs, and auth storage keys.
 */

import { APP_ID } from "@quant-ai/shared-types";

export { APP_ID };

export const DEVLAB_PORTAL_WEB_URL =
  process.env.NEXT_PUBLIC_DEVLAB_PORTAL_WEB_URL ?? "http://localhost:3000";

export const DEVLAB_PORTAL_API_URL =
  process.env.NEXT_PUBLIC_DEVLAB_PORTAL_API_URL ?? "http://localhost:4000";

export const QUANTAI_TIMINGS = {
  STATUS_POLL_INTERVAL_MS: Number(process.env.NEXT_PUBLIC_QUANTAI_STATUS_POLL_MS) || 60_000,
} as const;

export enum AuthQueryKey {
  APP = "app",
  REDIRECT = "redirect",
  PROMPT = "prompt",
}

export enum AuthStorageKey {
  ACCESS_TOKEN = "devlab_access_token",
  AUTH_TOKEN = "devlab_auth_token",
  AUTH_USER = "devlab_auth_user",
}

export const DEVLAB_PORTAL_ROUTES = {
  LOGIN(options: { redirectUrl: string; prompt?: string }): string {
    const params = new URLSearchParams();
    params.set(AuthQueryKey.APP, APP_ID);
    params.set(AuthQueryKey.REDIRECT, options.redirectUrl);
    if (options.prompt) {
      params.set(AuthQueryKey.PROMPT, options.prompt);
    }
    return `${DEVLAB_PORTAL_WEB_URL}/login?${params.toString()}`;
  },
} as const;
