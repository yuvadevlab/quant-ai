/**
 * @file apps/web/src/lib/seo.constants.ts
 * @description Canonical SEO metadata and site configuration for QuantAI public landing pages.
 */

import { PublicRoute } from "@quant-ai/shared-types";

export const SEO_SITE_CONFIG = {
  NAME: "QuantAI",
  TAGLINE: "Indian Market Intelligence & Options Research",
  BASE_URL: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://quant.yuvadevlab.com").replace(
    /\/+$/,
    "",
  ),
  DESCRIPTION:
    "Calm, transparent Indian market research workstation for NIFTY 50, BANKNIFTY, and SENSEX with interactive charts, immutable predictions ledger, Black-76 Options Lab, and Strategy Lab backtesting.",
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
  ] as const,
} as const;
