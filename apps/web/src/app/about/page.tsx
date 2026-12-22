/**
 * @file apps/web/src/app/about/page.tsx
 * @description Public SEO about page for QuantAI.
 */

import type { Metadata } from "next";
import { AboutPage } from "@/features/marketing/components/AboutPage";
import { SEO_SITE_CONFIG } from "@/lib/seo.constants";

export const metadata: Metadata = {
  title: `About — ${SEO_SITE_CONFIG.NAME}`,
  description: SEO_SITE_CONFIG.DESCRIPTION,
};

export default function AboutRoutePage() {
  return <AboutPage />;
}
