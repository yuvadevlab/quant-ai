/**
 * @file apps/web/src/features/shell/shell-nav-config.tsx
 * @description Navigation icons, group ordering, and builders for QuantAppShell.
 */

import type { ReactNode } from "react";
import {
  Activity,
  BarChart3,
  FlaskConical,
  MessageSquare,
  Settings,
  Sigma,
  Target,
} from "lucide-react";
import { AppRoute, NavGroupKey } from "@quant-ai/shared-types";
import type { QuantNavGroup, QuantNavItem } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

export const NAV_ICONS: Record<AppRoute, ReactNode> = {
  [AppRoute.HOME]: <Activity size={16} aria-hidden="true" />,
  [AppRoute.PREDICTIONS]: <Target size={16} aria-hidden="true" />,
  [AppRoute.ANALYTICS]: <BarChart3 size={16} aria-hidden="true" />,
  [AppRoute.ASSISTANT]: <MessageSquare size={16} aria-hidden="true" />,
  [AppRoute.CONFIG]: <Settings size={16} aria-hidden="true" />,
  [AppRoute.OPTIONS]: <Sigma size={16} aria-hidden="true" />,
  [AppRoute.STRATEGY_LAB]: <FlaskConical size={16} aria-hidden="true" />,
  [AppRoute.PROFILE]: null,
};

const MOBILE_ROUTE_ORDER: readonly AppRoute[] = [
  AppRoute.HOME,
  AppRoute.PREDICTIONS,
  AppRoute.OPTIONS,
  AppRoute.ASSISTANT,
  AppRoute.ANALYTICS,
];

const NAV_GROUP_ORDER: readonly NavGroupKey[] = [
  NavGroupKey.OVERVIEW,
  NavGroupKey.RESEARCH,
  NavGroupKey.PERFORMANCE,
  NavGroupKey.WORKSPACE,
];

export function buildNavItems(): readonly QuantNavItem[] {
  return UI_COPY.nav.map((item) => ({
    href: item.route,
    label: item.label,
    shortLabel: item.shortLabel,
    icon: NAV_ICONS[item.route],
  }));
}

export function buildNavGroups(): readonly QuantNavGroup[] {
  return NAV_GROUP_ORDER.map((groupKey) => ({
    key: groupKey,
    label: groupKey === NavGroupKey.OVERVIEW ? undefined : UI_COPY.navGroups[groupKey],
    items: UI_COPY.nav
      .filter((item) => item.group === groupKey)
      .map((item) => ({
        href: item.route,
        label: item.label,
        shortLabel: item.shortLabel,
        icon: NAV_ICONS[item.route],
      })),
  })).filter((g) => g.items.length > 0);
}

export function buildMobileNavItems(): readonly QuantNavItem[] {
  return MOBILE_ROUTE_ORDER.map((route) => {
    const match = UI_COPY.nav.find((item) => item.route === route);
    return {
      href: route,
      label: match ? match.label : route,
      shortLabel: match ? match.shortLabel : route,
      icon: NAV_ICONS[route],
    };
  });
}
