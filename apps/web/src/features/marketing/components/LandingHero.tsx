/**
 * @file apps/web/src/features/marketing/components/LandingHero.tsx
 * @description Homepage hero and static research workflow preview.
 */

import Link from "next/link";
import { Activity, ArrowRight, Calculator, FileText } from "lucide-react";
import { AppRoute, PublicRoute, QuantBadgeVariant } from "@quant-ai/shared-types";
import { Heading, QuantBadge, QuantButton, QuantCard, QuantNotice, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

const SNAPSHOT_ICONS = {
  market: Activity,
  model: Calculator,
  ledger: FileText,
} as const;

/** Renders the homepage introduction and non-live product preview. */
export function LandingHero() {
  const copy = UI_COPY.marketing;

  return (
    <section className="qa-mkt-home-hero" aria-labelledby="qa-mkt-home-title">
      <div className="qa-mkt-home-copy">
        <QuantBadge variant={QuantBadgeVariant.ACCENT}>{copy.hero.badge}</QuantBadge>
        <Heading as="h1" size="h1" id="qa-mkt-home-title" className="qa-mkt-home-title">
          {copy.hero.title}
        </Heading>
        <Text color="muted" className="qa-mkt-home-subtitle">
          {copy.hero.subtitle}
        </Text>
        <div className="qa-mkt-cta-row">
          <QuantButton asChild>
            <Link href={AppRoute.HOME}>
              {copy.ctaPrimary}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </QuantButton>
          <QuantButton variant="outline" asChild>
            <Link href={PublicRoute.FEATURES}>{copy.ctaSecondary}</Link>
          </QuantButton>
        </div>
        <Text variant="body-sm" color="muted" className="qa-mkt-home-note">
          {copy.hero.note}
        </Text>
      </div>

      <QuantCard className="qa-mkt-home-snapshot">
        <div className="qa-mkt-home-snapshot-head">
          <div>
            <Text variant="body-sm" color="muted">
              {copy.hero.snapshotEyebrow}
            </Text>
            <Heading as="h2" size="h4" className="qa-mkt-card-title">
              {copy.hero.snapshotTitle}
            </Heading>
          </div>
          <QuantBadge variant={QuantBadgeVariant.WARNING}>
            {copy.hero.snapshotFreshnessLabel}
          </QuantBadge>
        </div>
        <div className="qa-mkt-home-snapshot-steps">
          {copy.hero.snapshotSteps.map((step) => {
            const Icon = SNAPSHOT_ICONS[step.icon];
            return (
              <div className="qa-mkt-home-snapshot-step" key={step.title}>
                <span className="qa-mkt-home-icon">
                  <Icon size={17} aria-hidden="true" />
                </span>
                <div>
                  <Text className="qa-mkt-home-step-title">{step.title}</Text>
                  <Text variant="body-sm" color="muted">
                    {step.description}
                  </Text>
                </div>
              </div>
            );
          })}
        </div>
        <QuantNotice message={copy.hero.snapshotNotice} severity="info" />
      </QuantCard>
    </section>
  );
}
