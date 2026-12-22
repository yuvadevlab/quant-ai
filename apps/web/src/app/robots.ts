/**
 * @file apps/web/src/app/robots.ts
 * @description Dynamic robots.txt permitting public SEO landing pages and disallowing authenticated workstation routes.
 */

import type { MetadataRoute } from "next";
import { AppRoute, PublicRoute } from "@quant-ai/shared-types";
import { SEO_SITE_CONFIG } from "@/lib/seo.constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          PublicRoute.WELCOME,
          PublicRoute.FEATURES,
          PublicRoute.OPTIONS_GUIDE,
          PublicRoute.ARCHITECTURE,
          PublicRoute.ABOUT,
          "/sitemap.xml",
        ],
        disallow: [
          AppRoute.HOME,
          `${AppRoute.HOME}/*`,
          AppRoute.PREDICTIONS,
          `${AppRoute.PREDICTIONS}/*`,
          AppRoute.ANALYTICS,
          AppRoute.ASSISTANT,
          AppRoute.CONFIG,
          AppRoute.OPTIONS,
          AppRoute.STRATEGY_LAB,
          AppRoute.PROFILE,
          "/api/*",
        ],
      },
    ],
    sitemap: `${SEO_SITE_CONFIG.BASE_URL}/sitemap.xml`,
  };
}
