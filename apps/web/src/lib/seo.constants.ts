/**
 * @file apps/web/src/lib/seo.constants.ts
 * @description Canonical SEO metadata and site configuration for QuantAI public landing pages.
 */

import { PublicRoute } from "@quant-ai/shared-types";

export const SEO_SITE_CONFIG = {
  NAME: "QuantAI",
  TAGLINE: "Transparent Indian Market Research",
  BASE_URL: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://quant.yuvadevlab.com").replace(
    /\/+$/,
    "",
  ),
  DESCRIPTION:
    "A personal Indian market research workstation for delayed benchmark context, modeled Black-76 options, public news, and prediction tracking—with freshness and assumptions clearly shown. For general information and education, not investment advice.",
  KEYWORDS: [
    "NIFTY 50 analysis",
    "BANKNIFTY options research",
    "SENSEX chart",
    "Black-76 Greeks calculator",
    "Indian stock market research",
    "options chain analytics",
    "strategy backtesting India",
    "QuantAI",
  ],
  PUBLIC_ROUTES: [
    PublicRoute.WELCOME,
    PublicRoute.FEATURES,
    PublicRoute.OPTIONS_GUIDE,
    PublicRoute.ARCHITECTURE,
    PublicRoute.ABOUT,
    "/privacy-policy",
    "/terms-of-service",
  ] as const,
} as const;
