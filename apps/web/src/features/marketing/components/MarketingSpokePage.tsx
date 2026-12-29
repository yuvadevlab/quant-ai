/**
 * @file apps/web/src/features/marketing/components/MarketingSpokePage.tsx
 * @description Reusable public SEO spoke page template with JSON-LD breadcrumbs and TechArticle schema.
 */

import Link from "next/link";
import { QuantBadgeVariant } from "@quant-ai/shared-types";
import { Heading, QuantBadge, QuantButton, Text } from "@quant-ai/ui";
import { SEO_SITE_CONFIG } from "@/lib/seo.constants";
import { JsonLdScript } from "./JsonLdScript";
import { MarketingShell } from "./MarketingShell";

export interface MarketingSpokeCard {
  readonly key: string;
  readonly tag?: string;
  readonly title: string;
  readonly description: string;
}

export interface MarketingSpokePageProps {
  readonly route: string;
  readonly breadcrumbHomeLabel: string;
  readonly title: string;
  readonly subtitle: string;
  readonly cards: readonly MarketingSpokeCard[];
  readonly ctaLabel: string;
  readonly ctaHref: string;
}

export function MarketingSpokePage({
  route,
  breadcrumbHomeLabel,
  title,
  subtitle,
  cards,
  ctaLabel,
  ctaHref,
}: MarketingSpokePageProps) {
  const pageUrl = `${SEO_SITE_CONFIG.BASE_URL}${route}`;
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: breadcrumbHomeLabel,
          item: SEO_SITE_CONFIG.BASE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: title,
          item: pageUrl,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: title,
      description: subtitle,
      url: pageUrl,
      author: { "@id": `${SEO_SITE_CONFIG.BASE_URL}/#organization` },
      publisher: { "@id": `${SEO_SITE_CONFIG.BASE_URL}/#organization` },
      isPartOf: { "@id": `${SEO_SITE_CONFIG.BASE_URL}/#website` },
    },
  ];

  return (
    <MarketingShell>
      <JsonLdScript data={schemas} />

      <section className="qa-mkt-hero">
        <Heading as="h1" size="h1" className="qa-mkt-hero-title">
          {title}
        </Heading>
        <Text color="muted" className="qa-mkt-hero-sub">
          {subtitle}
        </Text>
      </section>

      <section className="qa-mkt-grid">
        {cards.map((card) => (
          <article key={card.key} className="qa-mkt-card">
            {card.tag && (
              <div>
                <QuantBadge variant={QuantBadgeVariant.ACCENT}>{card.tag}</QuantBadge>
              </div>
            )}
            <Heading as="h2" size="h4" className="qa-mkt-card-title">
              {card.title}
            </Heading>
            <Text variant="body-sm" color="muted" className="qa-mkt-card-body">
              {card.description}
            </Text>
          </article>
        ))}
      </section>

      <div className="qa-mkt-cta-row">
        <QuantButton asChild>
          <Link href={ctaHref}>{ctaLabel}</Link>
        </QuantButton>
      </div>
    </MarketingShell>
  );
}
