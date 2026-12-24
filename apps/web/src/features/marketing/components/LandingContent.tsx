/**
 * @file apps/web/src/features/marketing/components/LandingContent.tsx
 * @description Homepage trust points, workflow steps, and product feature cards.
 */

import {
  Activity,
  BarChart3,
  Bot,
  Calculator,
  FileText,
  Newspaper,
  ShieldCheck,
} from "lucide-react";
import { Heading, QuantCard, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

const TRUST_ICONS = {
  freshness: Activity,
  math: Calculator,
  research: ShieldCheck,
} as const;

const FEATURE_ICONS = {
  market: Activity,
  ledger: FileText,
  options: Calculator,
  news: Newspaper,
  analytics: BarChart3,
  assistant: Bot,
} as const;

/** Renders scannable trust, workflow, and feature sections. */
export function LandingContent() {
  const copy = UI_COPY.marketing;

  return (
    <>
      <section className="qa-mkt-home-trust-grid" aria-label={copy.howItWorks.eyebrow}>
        {copy.trustPoints.map((point) => {
          const Icon = TRUST_ICONS[point.icon];
          return (
            <QuantCard className="qa-mkt-home-trust-card" key={point.title}>
              <span className="qa-mkt-home-icon">
                <Icon size={17} aria-hidden="true" />
              </span>
              <Heading as="h2" size="h4" className="qa-mkt-card-title">
                {point.title}
              </Heading>
              <Text variant="body-sm" color="muted">
                {point.description}
              </Text>
            </QuantCard>
          );
        })}
      </section>

      <section className="qa-stack" id="workflow" aria-labelledby="qa-mkt-home-workflow">
        <div className="qa-mkt-section-head">
          <Text variant="body-sm" className="qa-mkt-home-eyebrow">
            {copy.howItWorks.eyebrow}
          </Text>
          <Heading as="h2" size="h2" id="qa-mkt-home-workflow" className="qa-mkt-section-title">
            {copy.howItWorks.heading}
          </Heading>
          <Text variant="body-sm" color="muted">
            {copy.howItWorks.subtitle}
          </Text>
        </div>
        <div className="qa-mkt-home-step-grid">
          {copy.howItWorks.steps.map((step) => (
            <QuantCard className="qa-mkt-home-flow-card" key={step.num}>
              <Text variant="body-sm" className="qa-mkt-home-step-number">
                {step.num}
              </Text>
              <Heading as="h3" size="h4" className="qa-mkt-card-title">
                {step.title}
              </Heading>
              <Text variant="body-sm" color="muted">
                {step.description}
              </Text>
            </QuantCard>
          ))}
        </div>
      </section>

      <section className="qa-stack" aria-labelledby="qa-mkt-home-features">
        <div className="qa-mkt-section-head">
          <Text variant="body-sm" className="qa-mkt-home-eyebrow">
            {copy.highlightsHeading.eyebrow}
          </Text>
          <Heading as="h2" size="h2" id="qa-mkt-home-features" className="qa-mkt-section-title">
            {copy.highlightsHeading.title}
          </Heading>
        </div>
        <div className="qa-mkt-home-feature-grid">
          {copy.highlights.map((feature) => {
            const Icon = FEATURE_ICONS[feature.icon];
            return (
              <QuantCard className="qa-mkt-home-feature-card" key={feature.title}>
                <span className="qa-mkt-home-icon">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <Heading as="h3" size="h4" className="qa-mkt-card-title">
                  {feature.title}
                </Heading>
                <Text variant="body-sm" color="muted">
                  {feature.description}
                </Text>
              </QuantCard>
            );
          })}
        </div>
      </section>
    </>
  );
}
