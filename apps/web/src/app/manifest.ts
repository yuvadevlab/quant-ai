/**
 * @file apps/web/src/app/manifest.ts
 * @description Dynamic Web App Manifest configuration for QuantAI.
 */

import type { MetadataRoute } from "next";
import { SEO_SITE_CONFIG } from "@/lib/seo.constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SEO_SITE_CONFIG.NAME} — ${SEO_SITE_CONFIG.TAGLINE}`,
    short_name: SEO_SITE_CONFIG.NAME,
    description: SEO_SITE_CONFIG.DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
