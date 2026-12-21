/**
 * @file apps/web/src/features/config/components/ConfigConsolePage.tsx
 * @description Read-only Configuration Console displaying versioned namespace baselines.
 */

import {
  ConfigNamespace,
  DEFAULT_CONFIG_BASELINES,
  QuantBadgeVariant,
} from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantCard,
  QuantCodeBlock,
  QuantPageHeader,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { CONFIG_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { SourcesPanel } from "./SourcesPanel";

export function ConfigConsolePage() {
  return (
    <>
      <QuantPageHeader
        title={UI_COPY.config.title}
        subtitle={UI_COPY.config.subtitle}
        action={<PageGuideButton guide={CONFIG_GUIDE} />}
      />

      <SourcesPanel />

      <section className="qa-stack">
        {Object.values(ConfigNamespace).map((namespace) => (
          <QuantCard
            key={namespace}
            label={UI_COPY.config.namespaceLabels[namespace]}
            meta={namespace}
            badge={
              <QuantBadge variant={QuantBadgeVariant.ACCENT}>
                {UI_COPY.config.versionBadge}
              </QuantBadge>
            }
          >
            <QuantCodeBlock
              language="json"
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
