/**
 * @file apps/web/src/middleware.ts
 * @description Edge middleware enforcing DevLab Portal SSO authentication on all routes.
 */

import { NextResponse, type NextRequest } from "next/server";
import { PublicRoute } from "@quant-ai/shared-types";
import { createDevLabMiddleware } from "@yuva-devlab/auth-client/next";
import { APP_ID, DEVLAB_PORTAL_API_URL, DEVLAB_PORTAL_WEB_URL } from "@/lib/app-constants";

const ssoMiddleware = createDevLabMiddleware({
  appId: APP_ID,
  portalWebUrl: DEVLAB_PORTAL_WEB_URL,
  portalApiUrl: DEVLAB_PORTAL_API_URL,
  nextResponse: NextResponse,
  publicRoutes: [
    PublicRoute.WELCOME,
    PublicRoute.FEATURES,
    PublicRoute.OPTIONS_GUIDE,
    PublicRoute.ARCHITECTURE,
    PublicRoute.ABOUT,
  ],
});

export function middleware(request: NextRequest) {
  return ssoMiddleware(request);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|opengraph-image|apple-icon|icon\\.svg|manifest\\.webmanifest|robots\\.txt|sitemap\\.xml|.*\\..*).*)",
  ],
};
