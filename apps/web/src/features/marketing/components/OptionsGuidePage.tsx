/**
 * @file apps/web/src/features/marketing/components/OptionsGuidePage.tsx
 * @description Public SEO overview of Options Lab math powered by MarketingSpokePage.
 */

import { AppRoute, PublicRoute } from "@quant-ai/shared-types";
import { UI_COPY } from "@/lib/ui-copy";
import { MarketingSpokePage } from "./MarketingSpokePage";

export function OptionsGuidePage() {
  const copy = UI_COPY.marketing.optionsGuidePage;

  return (
    <MarketingSpokePage
      route={PublicRoute.OPTIONS_GUIDE}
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
      ctaHref={AppRoute.OPTIONS}
    />
  );
}
