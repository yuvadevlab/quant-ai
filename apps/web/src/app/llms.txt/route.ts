/**
 * @file apps/web/src/app/llms.txt/route.ts
 * @description Curated machine-readable documentation manifest for AI search engines and knowledg-ai crawling.
 */

import { NextResponse } from "next/server";
import { PublicRoute } from "@quant-ai/shared-types";
import { SEO_SITE_CONFIG } from "@/lib/seo.constants";

function fullUrl(route: string): string {
  return route === "/" ? SEO_SITE_CONFIG.BASE_URL : `${SEO_SITE_CONFIG.BASE_URL}${route}`;
}

export async function GET(): Promise<NextResponse> {
  const lines = [
    `# ${SEO_SITE_CONFIG.NAME}`,
    "",
    `> ${SEO_SITE_CONFIG.DESCRIPTION}`,
    "",
    "## Public Documentation",
    `- [Overview](${fullUrl(PublicRoute.WELCOME)}): ${SEO_SITE_CONFIG.TAGLINE} — product workflow, freshness boundaries, and FAQ.`,
    `- [Features](${fullUrl(PublicRoute.FEATURES)}): Walkthrough of every QuantAI research screen and analysis module.`,
    `- [Options Guide](${fullUrl(PublicRoute.OPTIONS_GUIDE)}): Black-76 pricing, Greeks, and volatility modeling assumptions.`,
    `- [Architecture](${fullUrl(PublicRoute.ARCHITECTURE)}): System topology, data freshness pipeline, and ecosystem integration.`,
    `- [About](${fullUrl(PublicRoute.ABOUT)}): Research philosophy, transparency standards, and disclaimers.`,
    "",
    "## Policies",
    `- [Privacy Policy](${fullUrl("/privacy-policy")}): Privacy commitments and zero data monetization policy.`,
    `- [Terms of Service](${fullUrl("/terms-of-service")}): Educational disclaimer, freshness caveats, and usage guidelines.`,
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
