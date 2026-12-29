/**
 * @file apps/web/src/features/marketing/components/AboutPage.tsx
 * @description Public SEO about page powered by MarketingSpokePage.
 */

import { AppRoute, PublicRoute } from "@quant-ai/shared-types";
import { UI_COPY } from "@/lib/ui-copy";
import { MarketingSpokePage } from "./MarketingSpokePage";

export function AboutPage() {
  const copy = UI_COPY.marketing.aboutPage;

  return (
    <MarketingSpokePage
      route={PublicRoute.ABOUT}
      breadcrumbHomeLabel={UI_COPY.brand.name}
      title={copy.title}
      subtitle={copy.subtitle}
      cards={copy.sections.map((section) => ({
        key: section.heading,
        title: section.heading,
        description: section.body,
      }))}
      ctaLabel={UI_COPY.marketing.ctaPrimary}
      ctaHref={AppRoute.HOME}
    />
  );
}
