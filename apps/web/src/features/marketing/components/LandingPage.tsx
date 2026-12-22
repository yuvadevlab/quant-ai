/**
 * @file apps/web/src/features/marketing/components/LandingPage.tsx
 * @description Primary public SEO landing page built exclusively from @quant-ai/ui typography and card primitives.
 */

import Link from "next/link";
import { AppRoute, PublicRoute, QuantBadgeVariant } from "@quant-ai/shared-types";
import { Heading, QuantBadge, QuantButton, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { MarketingShell } from "./MarketingShell";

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
      <section className="qa-mkt-hero">
        <QuantBadge variant={QuantBadgeVariant.ACCENT}>{copy.hero.badge}</QuantBadge>
        <Heading as="h1" size="h1" className="qa-mkt-hero-title">
          {copy.hero.title}
        </Heading>
        <Text color="muted" className="qa-mkt-hero-sub">
          {copy.hero.subtitle}
        </Text>
        <div className="qa-mkt-cta-row">
          <QuantButton asChild>
            <Link href={AppRoute.HOME}>{copy.ctaPrimary}</Link>
          </QuantButton>
          <QuantButton variant="outline" asChild>
            <Link href={PublicRoute.FEATURES}>{copy.ctaSecondary}</Link>
          </QuantButton>
        </div>
      </section>

      <section className="qa-mkt-grid">
        {copy.highlights.map((item) => (
          <article key={item.title} className="qa-mkt-card">
            <Heading as="h2" size="h4" className="qa-mkt-card-title">
              {item.title}
            </Heading>
            <Text variant="body-sm" color="muted" className="qa-mkt-card-body">
              {item.description}
            </Text>
          </article>
        ))}
      </section>

      <section className="qa-stack">
        <div className="qa-mkt-section-head">
          <Heading as="h2" size="h2" className="qa-mkt-section-title">
            {copy.howItWorks.heading}
          </Heading>
          <Text variant="body-sm" color="muted" className="qa-mkt-card-body">
            {copy.howItWorks.subtitle}
          </Text>
        </div>
        <div className="qa-mkt-step-grid">
          {copy.howItWorks.steps.map((step) => (
            <article key={step.num} className="qa-mkt-step">
              <Text variant="body-sm" className="qa-mkt-step-num">
                {step.num}
              </Text>
              <Heading as="h3" size="h4" className="qa-mkt-card-title">
                {step.title}
              </Heading>
              <Text variant="body-sm" color="muted" className="qa-mkt-card-body">
                {step.description}
              </Text>
            </article>
          ))}
        </div>
      </section>

      <section className="qa-mkt-banner">
        <Heading as="h2" size="h4" className="qa-mkt-card-title">
          {copy.freshnessBanner.heading}
        </Heading>
        <Text variant="body-sm" color="muted" className="qa-mkt-card-body">
          {copy.freshnessBanner.body}
        </Text>
      </section>

      <section className="qa-stack">
        <Heading as="h2" size="h2" className="qa-mkt-section-title">
          {copy.faq.heading}
        </Heading>
        <div className="qa-mkt-faq-list">
          {copy.faq.items.map((item) => (
            <article key={item.q} className="qa-mkt-faq-item">
              <Heading as="h3" size="h4" className="qa-mkt-card-title">
                {item.q}
              </Heading>
              <Text variant="body-sm" color="muted" className="qa-mkt-card-body">
                {item.a}
              </Text>
            </article>
          ))}
        </div>
      </section>
    </MarketingShell>
  );
}
