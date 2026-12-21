/**
 * @file apps/web/src/features/overview/components/OverviewPage.tsx
 * @description Market Overview view displaying benchmark indices and system readiness.
 */

import { CORE_INDICES } from "@quant-ai/config-defaults";
import { DataFreshness } from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantBadgeVariant,
  QuantCard,
  QuantCardGrid,
  QuantNotice,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

export function OverviewPage() {
  return (
    <>
      <section className="qa-page-header">
        <h1 className="qa-page-title">{UI_COPY.overview.title}</h1>
        <p className="qa-page-subtitle">{UI_COPY.overview.subtitle}</p>
      </section>

      <QuantNotice
        message={UI_COPY.overview.providerNotice}
        trailing={
          <QuantBadge variant={QuantBadgeVariant.ACCENT}>
            {UI_COPY.freshness[DataFreshness.UNAVAILABLE]}
          </QuantBadge>
        }
      />

      <section>
        <h2 className="qa-section-title">{UI_COPY.overview.indicesHeading}</h2>
        <QuantCardGrid>
          {CORE_INDICES.map((index) => (
            <QuantCard
              key={index.symbol}
              label={index.name}
              value={UI_COPY.overview.emptyValue}
              meta={UI_COPY.freshness[DataFreshness.UNAVAILABLE]}
            />
          ))}
        </QuantCardGrid>
      </section>

      <section>
        <h2 className="qa-section-title">{UI_COPY.overview.statusHeading}</h2>
        <QuantCardGrid>
          <QuantCard
            label={UI_COPY.overview.cards.webTitle}
            meta={UI_COPY.overview.cards.webMeta}
          />
          <QuantCard
            label={UI_COPY.overview.cards.apiTitle}
            meta={UI_COPY.overview.cards.apiMeta}
          />
          <QuantCard
            label={UI_COPY.overview.cards.engineTitle}
            meta={UI_COPY.overview.cards.engineMeta}
          />
          <QuantCard
            label={UI_COPY.overview.cards.aiTitle}
            meta={UI_COPY.overview.cards.aiMeta}
          />
        </QuantCardGrid>
      </section>
    </>
  );
}
