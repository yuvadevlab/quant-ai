/**
 * @file apps/web/src/features/overview/components/OverviewBreadthCard.tsx
 * @description Market breadth and sector leadership panel rendering live bars or honest empty state.
 */

import { ValueTone } from "@quant-ai/shared-types";
import { Heading, QuantCard, QuantEmptyState, QuantMeterBar, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

export interface SectorBreadthItem {
  readonly name: string;
  readonly changePct: number;
}

export interface OverviewBreadthCardProps {
  readonly advancers?: number | null;
  readonly decliners?: number | null;
  readonly sectors?: readonly SectorBreadthItem[];
}

export function OverviewBreadthCard({
  advancers = null,
  decliners = null,
  sectors = [],
}: OverviewBreadthCardProps) {
  const copy = UI_COPY.liveAnalysis;
  const hasBreadth =
    advancers !== null &&
    decliners !== null &&
    Number.isFinite(advancers) &&
    Number.isFinite(decliners) &&
    advancers + decliners > 0;

  if (!hasBreadth && sectors.length === 0) {
    return (
      <section className="qa-stack">
        <Heading as="h2" className="qa-section-title">
          {copy.breadthHeading}
        </Heading>
        <QuantEmptyState
          title={copy.breadthEmptyTitle}
          description={copy.breadthEmptyDescription}
        />
      </section>
    );
  }

  const total = hasBreadth ? (advancers ?? 0) + (decliners ?? 0) : 1;
  const advPct = hasBreadth ? ((advancers ?? 0) / total) * 100 : 50;
  const maxAbs = Math.max(1, ...sectors.map((s) => Math.abs(s.changePct)));

  return (
    <section className="qa-stack">
      <Heading as="h2" className="qa-section-title">
        {copy.breadthHeading}
      </Heading>
      <QuantCard>
        {hasBreadth ? (
          <div className="qa-breadth-row">
            <div className="qa-breadth-side">
              <span>Adv</span>
              <Text as="strong">{advancers}</Text>
            </div>
            <div className="qa-breadth-bar" aria-hidden="true">
              <span className="qa-breadth-bar-adv" style={{ width: `${advPct.toFixed(1)}%` }} />
            </div>
            <div className="qa-breadth-side">
              <span>Dec</span>
              <Text as="strong">{decliners}</Text>
            </div>
          </div>
        ) : null}

        {sectors.length > 0 ? (
          <div className="qa-meter-list">
            {sectors.map((sector) => {
              const tone =
                sector.changePct > 0
                  ? ValueTone.POSITIVE
                  : sector.changePct < 0
                    ? ValueTone.NEGATIVE
                    : ValueTone.NEUTRAL;
              return (
                <QuantMeterBar
                  key={sector.name}
                  label={sector.name}
                  valueLabel={`${sector.changePct >= 0 ? "+" : ""}${sector.changePct.toFixed(2)}%`}
                  percent={(Math.abs(sector.changePct) / maxAbs) * 100}
                  tone={tone}
                />
              );
            })}
          </div>
        ) : null}
      </QuantCard>
    </section>
  );
}
