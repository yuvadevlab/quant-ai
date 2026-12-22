/**
 * @file apps/web/src/features/marketing/components/AboutPage.tsx
 * @description Public SEO about page built from @quant-ai/ui typography primitives.
 */

import Link from "next/link";
import { AppRoute } from "@quant-ai/shared-types";
import { Heading, QuantButton, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { MarketingShell } from "./MarketingShell";

export function AboutPage() {
  const copy = UI_COPY.marketing.aboutPage;

  return (
    <MarketingShell>
      <section className="qa-mkt-hero">
        <Heading as="h1" size="h1" className="qa-mkt-hero-title">
          {copy.title}
        </Heading>
        <Text color="muted" className="qa-mkt-hero-sub">
          {copy.subtitle}
        </Text>
      </section>

      <section className="qa-mkt-grid">
        {copy.sections.map((section) => (
          <article key={section.heading} className="qa-mkt-card">
            <Heading as="h2" size="h4" className="qa-mkt-card-title">
              {section.heading}
            </Heading>
            <Text variant="body-sm" color="muted" className="qa-mkt-card-body">
              {section.body}
            </Text>
          </article>
        ))}
      </section>

      <div className="qa-mkt-cta-row">
        <QuantButton asChild>
          <Link href={AppRoute.HOME}>{UI_COPY.marketing.ctaPrimary}</Link>
        </QuantButton>
      </div>
    </MarketingShell>
  );
}
