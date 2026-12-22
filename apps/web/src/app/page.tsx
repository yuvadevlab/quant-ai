/**
 * @file apps/web/src/app/page.tsx
 * @description Public SEO landing page for QuantAI (root route, matches fin-ai/portal/ai-studio).
 */

import type { Metadata } from "next";
import { LandingPage } from "@/features/marketing/components/LandingPage";
import { SEO_SITE_CONFIG } from "@/lib/seo.constants";

export const metadata: Metadata = {
  title: `${SEO_SITE_CONFIG.NAME} — ${SEO_SITE_CONFIG.TAGLINE}`,
  description: SEO_SITE_CONFIG.DESCRIPTION,
  keywords: [...SEO_SITE_CONFIG.KEYWORDS],
  openGraph: {
    title: `${SEO_SITE_CONFIG.NAME} — ${SEO_SITE_CONFIG.TAGLINE}`,
    description: SEO_SITE_CONFIG.DESCRIPTION,
    type: "website",
  },
};

export default function RootLandingPage() {
  return <LandingPage />;
}
