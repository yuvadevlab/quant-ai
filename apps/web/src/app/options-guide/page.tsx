/**
 * @file apps/web/src/app/options-guide/page.tsx
 * @description Public SEO page explaining Options Lab pricing, Greeks, and risk ladders.
 */

import type { Metadata } from "next";
import { OptionsGuidePage } from "@/features/marketing/components/OptionsGuidePage";
import { SEO_SITE_CONFIG } from "@/lib/seo.constants";

export const metadata: Metadata = {
  title: `Options & Math — ${SEO_SITE_CONFIG.NAME}`,
  description: SEO_SITE_CONFIG.DESCRIPTION,
};

export default function OptionsGuideRoutePage() {
  return <OptionsGuidePage />;
}
