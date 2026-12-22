/**
 * @file apps/web/src/app/features/page.tsx
 * @description Public SEO features page for QuantAI.
 */

import type { Metadata } from "next";
import { FeaturesPage } from "@/features/marketing/components/FeaturesPage";
import { SEO_SITE_CONFIG } from "@/lib/seo.constants";

export const metadata: Metadata = {
  title: `Features — ${SEO_SITE_CONFIG.NAME}`,
  description: SEO_SITE_CONFIG.DESCRIPTION,
  keywords: [...SEO_SITE_CONFIG.KEYWORDS],
};

export default function FeaturesRoutePage() {
  return <FeaturesPage />;
}
