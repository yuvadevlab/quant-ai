/**
 * @file apps/web/src/features/marketing/components/LandingDetails.tsx
 * @description Homepage product boundaries, freshness explanation, FAQ, and closing actions.
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppRoute, PublicRoute } from "@quant-ai/shared-types";
import { Heading, QuantButton, QuantCard, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

/** Renders product limitations, FAQs, and the final public-page navigation. */
export function LandingDetails() {
  const copy = UI_COPY.marketing;

  return (
    <>
      <section className="qa-mkt-home-boundaries" aria-labelledby="qa-mkt-home-boundaries-title">
        <div>
          <Text variant="body-sm" className="qa-mkt-home-eyebrow">
            {copy.boundaries.eyebrow}
          </Text>
          <Heading
            as="h2"
            size="h2"
            id="qa-mkt-home-boundaries-title"
            className="qa-mkt-section-title"
          >
            {copy.boundaries.heading}
          </Heading>
          <Text color="muted">{copy.boundaries.body}</Text>
        </div>
        <QuantCard className="qa-mkt-home-boundary-card">
          <BoundaryList title={copy.boundaries.includedTitle} items={copy.boundaries.included} />
          <BoundaryList title={copy.boundaries.excludedTitle} items={copy.boundaries.excluded} />
        </QuantCard>
      </section>

      <QuantCard className="qa-mkt-home-freshness">
        <Heading as="h2" size="h4" className="qa-mkt-card-title">
          {copy.freshnessBanner.heading}
        </Heading>
        <Text variant="body-sm" color="muted">
          {copy.freshnessBanner.body}
        </Text>
      </QuantCard>

      <section className="qa-stack" aria-labelledby="qa-mkt-home-faq">
        <Heading as="h2" size="h2" id="qa-mkt-home-faq" className="qa-mkt-section-title">
          {copy.faq.heading}
        </Heading>
        <div className="qa-mkt-faq-list">
          {copy.faq.items.map((item) => (
            <QuantCard className="qa-mkt-faq-item" key={item.q}>
              <Heading as="h3" size="h4" className="qa-mkt-card-title">
                {item.q}
              </Heading>
              <Text variant="body-sm" color="muted">
                {item.a}
              </Text>
            </QuantCard>
          ))}
        </div>
      </section>

      <QuantCard className="qa-mkt-home-close">
        <Heading as="h2" size="h2" className="qa-mkt-card-title">
          {copy.closing.heading}
        </Heading>
        <Text color="muted">{copy.closing.body}</Text>
        <div className="qa-mkt-cta-row">
          <QuantButton asChild>
            <Link href={AppRoute.HOME}>
              {copy.ctaPrimary}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </QuantButton>
          <QuantButton variant="outline" asChild>
            <Link href={PublicRoute.OPTIONS_GUIDE}>{copy.ctaOptionsGuide}</Link>
          </QuantButton>
        </div>
      </QuantCard>
    </>
  );
}

function BoundaryList({
  title,
  items,
}: {
  readonly title: string;
  readonly items: readonly string[];
}) {
  return (
    <div>
      <Heading as="h3" size="h4" className="qa-mkt-card-title">
        {title}
      </Heading>
      <ul>
        {items.map((item) => (
          <li key={item}>
            <Text variant="body-sm">{item}</Text>
          </li>
        ))}
      </ul>
    </div>
  );
}
