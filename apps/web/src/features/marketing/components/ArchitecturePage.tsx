/**
 * @file apps/web/src/features/marketing/components/ArchitecturePage.tsx
 * @description Public SEO overview of QuantAI architecture powered by MarketingSpokePage.
 */

import { AppRoute, PublicRoute } from "@quant-ai/shared-types";
import { UI_COPY } from "@/lib/ui-copy";
import { MarketingSpokePage } from "./MarketingSpokePage";

export function ArchitecturePage() {
  const copy = UI_COPY.marketing.architecturePage;

  return (
    <MarketingSpokePage
      route={PublicRoute.ARCHITECTURE}
      breadcrumbHomeLabel={UI_COPY.brand.name}
      title={copy.title}
      subtitle={copy.subtitle}
      cards={copy.items.map((item) => ({
        key: item.title,
        tag: item.tag,
        title: item.title,
        description: item.description,
      }))}
      ctaLabel={UI_COPY.marketing.ctaPrimary}
      ctaHref={AppRoute.HOME}
    />
  );
}
