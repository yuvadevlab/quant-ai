/**
 * @file apps/web/src/features/config/components/ConfigConsolePage.tsx
 * @description Read-only Configuration Console displaying versioned namespace baselines.
 */

import { DEFAULT_CONFIG_BASELINES } from "@quant-ai/config-defaults";
import { ConfigNamespace } from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantBadgeVariant,
  QuantCard,
  QuantCodeBlock,
  QuantPageHeader,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

export function ConfigConsolePage() {
  return (
    <>
      <QuantPageHeader
        title={UI_COPY.config.title}
        subtitle={UI_COPY.config.subtitle}
      />

      <section className="qa-stack">
        {Object.values(ConfigNamespace).map((namespace) => (
          <QuantCard
            key={namespace}
            label={UI_COPY.config.namespaceLabels[namespace]}
            meta={namespace}
          >
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>
              {UI_COPY.config.versionBadge}
            </QuantBadge>
            <QuantCodeBlock
              content={JSON.stringify(
                DEFAULT_CONFIG_BASELINES[namespace],
                null,
                2,
              )}
            />
          </QuantCard>
        ))}
      </section>
    </>
  );
}
