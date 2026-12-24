/**
 * @file apps/web/src/features/marketing/components/LandingPage.tsx
 * @description Public product homepage for QuantAI's transparent research workflow.
 */

import { UI_COPY } from "@/lib/ui-copy";
import { LandingContent } from "./LandingContent";
import { LandingDetails } from "./LandingDetails";
import { LandingHero } from "./LandingHero";
import { MarketingShell } from "./MarketingShell";

/** Renders the public homepage and its static, non-market-data product preview. */
export function LandingPage() {
  const copy = UI_COPY.marketing;
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <MarketingShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <LandingHero />
      <LandingContent />
      <LandingDetails />
    </MarketingShell>
  );
}
