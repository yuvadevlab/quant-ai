/**
 * @file apps/web/src/app/architecture/page.tsx
 * @description Public SEO page explaining QuantAI system architecture.
 */

import type { Metadata } from "next";
import { ArchitecturePage } from "@/features/marketing/components/ArchitecturePage";
import { SEO_SITE_CONFIG } from "@/lib/seo.constants";

export const metadata: Metadata = {
  title: `Architecture — ${SEO_SITE_CONFIG.NAME}`,
  description: SEO_SITE_CONFIG.DESCRIPTION,
};

export default function ArchitectureRoutePage() {
  return <ArchitecturePage />;
}
