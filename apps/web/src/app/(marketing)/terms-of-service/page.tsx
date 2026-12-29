/**
 * @file apps/web/src/app/(marketing)/terms-of-service/page.tsx
 * @description Public SEO Terms of Service page for QuantAI.
 */

import type { Metadata } from "next";
import { PublicRoute } from "@quant-ai/shared-types";
import { MarketingSpokePage } from "@/features/marketing/components/MarketingSpokePage";
import { SEO_SITE_CONFIG } from "@/lib/seo.constants";
import { LEGAL_ROUTES, QUANT_LEGAL_COPY } from "@/lib/ui-copy/legal";
import { UI_COPY } from "@/lib/ui-copy";

const copy = QUANT_LEGAL_COPY.TERMS;

export const metadata: Metadata = {
  title: copy.META_TITLE,
  description: copy.META_DESCRIPTION,
  alternates: {
    canonical: `${SEO_SITE_CONFIG.BASE_URL}${LEGAL_ROUTES.TERMS_OF_SERVICE}`,
  },
};

export default function TermsOfServicePage() {
  return (
    <MarketingSpokePage
      route={LEGAL_ROUTES.TERMS_OF_SERVICE}
      breadcrumbHomeLabel={UI_COPY.brand.name}
      title={copy.TITLE}
      subtitle={copy.SUBTITLE}
      cards={copy.SECTIONS.map((section) => ({
        key: section.key,
        title: section.title,
        description: section.description,
      }))}
      ctaLabel={UI_COPY.marketing.ctaSecondary}
      ctaHref={PublicRoute.OPTIONS_GUIDE}
    />
  );
}
