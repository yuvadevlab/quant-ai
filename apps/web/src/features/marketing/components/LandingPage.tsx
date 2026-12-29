/**
 * @file apps/web/src/features/marketing/components/LandingPage.tsx
 * @description Public product homepage for QuantAI's transparent research workflow.
 */

import { SEO_SITE_CONFIG } from "@/lib/seo.constants";
import { UI_COPY } from "@/lib/ui-copy";
import { JsonLdScript } from "./JsonLdScript";
import { LandingContent } from "./LandingContent";
import { LandingDetails } from "./LandingDetails";
import { LandingHero } from "./LandingHero";
import { MarketingShell } from "./MarketingShell";

/** Renders the public homepage and its static, non-market-data product preview. */
export function LandingPage() {
  const copy = UI_COPY.marketing;
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${SEO_SITE_CONFIG.BASE_URL}/#organization`,
      name: SEO_SITE_CONFIG.NAME,
      url: SEO_SITE_CONFIG.BASE_URL,
      sameAs: ["https://github.com/yuvadevlab"],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SEO_SITE_CONFIG.BASE_URL}/#website`,
      name: SEO_SITE_CONFIG.NAME,
      url: SEO_SITE_CONFIG.BASE_URL,
      description: SEO_SITE_CONFIG.DESCRIPTION,
      publisher: { "@id": `${SEO_SITE_CONFIG.BASE_URL}/#organization` },
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "@id": `${SEO_SITE_CONFIG.BASE_URL}/#software`,
      name: SEO_SITE_CONFIG.NAME,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      description: SEO_SITE_CONFIG.DESCRIPTION,
      url: SEO_SITE_CONFIG.BASE_URL,
      author: { "@id": `${SEO_SITE_CONFIG.BASE_URL}/#organization` },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: copy.faq.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ];

  return (
    <MarketingShell>
      <JsonLdScript data={schemas} />
      <LandingHero />
      <LandingContent />
      <LandingDetails />
    </MarketingShell>
  );
}
