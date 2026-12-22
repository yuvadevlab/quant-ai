/**
 * @file apps/web/src/app/sitemap.ts
 * @description Dynamic XML sitemap indexing canonical public QuantAI landing pages.
 */

import type { MetadataRoute } from "next";
import { SEO_SITE_CONFIG } from "@/lib/seo.constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return SEO_SITE_CONFIG.PUBLIC_ROUTES.map((route, idx) => ({
    url: `${SEO_SITE_CONFIG.BASE_URL}${route}`,
    lastModified: now,
    changeFrequency: idx === 0 ? "weekly" : "monthly",
    priority: idx === 0 ? 1.0 : 0.8,
  }));
}
