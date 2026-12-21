/**
 * @file apps/api/src/modules/auth/auth.service.ts
 * @description Resolves DevLab Portal SSO metadata and extracts authenticated token claims.
 */

import { Injectable } from "@nestjs/common";

const DEFAULT_PORTAL_WEB_URL = "http://localhost:3000";
const DEFAULT_PORTAL_API_URL = "http://localhost:4000";
const APP_ID = "quantai";

@Injectable()
export class AuthService {
  getSsoInfo() {
    const portalWebUrl = (
      process.env.DEVLAB_PORTAL_WEB_URL ??
      process.env.NEXT_PUBLIC_DEVLAB_PORTAL_WEB_URL ??
      DEFAULT_PORTAL_WEB_URL
    ).replace(/\/+$/, "");

    const portalApiUrl = (
      process.env.DEVLAB_PORTAL_API_URL ??
      process.env.NEXT_PUBLIC_DEVLAB_PORTAL_API_URL ??
      DEFAULT_PORTAL_API_URL
    ).replace(/\/+$/, "");

    const params = new URLSearchParams({ app: APP_ID });
    return {
      appId: APP_ID,
      portalWebUrl,
      portalApiUrl,
      jwksUrl: `${portalApiUrl}/.well-known/jwks.json`,
      ssoUrl: `${portalWebUrl}/login?${params.toString()}`,
    };
  }

  decodeBearerClaims(authorization?: string) {
    if (!authorization || !authorization.startsWith("Bearer ")) {
      return { authenticated: false, user: null };
    }
    const token = authorization.slice(7).trim();
    const parts = token.split(".");
    const payloadSegment = parts[1];
    if (parts.length !== 3 || !payloadSegment) {
      return { authenticated: false, user: null };
    }
    try {
      const base64 = payloadSegment.replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(
        Buffer.from(base64, "base64").toString("utf8"),
      ) as Record<string, unknown>;
      if (typeof payload.email !== "string") {
        return { authenticated: false, user: null };
      }
      return {
        authenticated: true,
        user: {
          id: String(payload.sub ?? payload.id ?? ""),
          email: payload.email,
          name:
            typeof payload.name === "string"
              ? payload.name
              : payload.email.split("@")[0],
          role: typeof payload.role === "string" ? payload.role : undefined,
        },
      };
    } catch {
      return { authenticated: false, user: null };
    }
  }
}
