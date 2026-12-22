/**
 * @file apps/web/src/features/marketing/components/FeaturesPage.tsx
 * @description Detailed public SEO walkthrough of every screen inside QuantAI using @quant-ai/ui primitives.
 */

import Link from "next/link";
import { AppRoute, QuantBadgeVariant } from "@quant-ai/shared-types";
import { Heading, QuantBadge, QuantButton, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { MarketingShell } from "./MarketingShell";

export function FeaturesPage() {
  const copy = UI_COPY.marketing.featuresPage;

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
        {copy.items.map((item) => (
          <article key={item.title} className="qa-mkt-card">
            <div>
              <QuantBadge variant={QuantBadgeVariant.ACCENT}>{item.tag}</QuantBadge>
            </div>
            <Heading as="h2" size="h4" className="qa-mkt-card-title">
              {item.title}
            </Heading>
            <Text variant="body-sm" color="muted" className="qa-mkt-card-body">
              {item.description}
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
