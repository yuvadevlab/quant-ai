/**
 * @file apps/web/src/features/shell/shell-nav-config.tsx
 * @description Navigation icons, group ordering, and builders matching the QuantAI workspace structure.
 */

import type { ReactNode } from "react";
import {
  Activity,
  BarChart3,
  Check,
  Compass,
  LayoutDashboard,
  LineChart,
  MessageSquare,
  Newspaper,
  Settings,
  SlidersHorizontal,
  Target,
  Zap,
} from "lucide-react";
import { AppRoute, NavGroupKey } from "@quant-ai/shared-types";
import type { QuantNavGroup, QuantNavItem } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

export const NAV_ICONS: Record<AppRoute, ReactNode> = {
  [AppRoute.HOME]: <LayoutDashboard size={16} aria-hidden="true" />,
  [AppRoute.MARKET_INTELLIGENCE]: <Activity size={16} aria-hidden="true" />,
  [AppRoute.TRADING_CALLS]: <Target size={16} aria-hidden="true" />,
  [AppRoute.OPTIONS]: <BarChart3 size={16} aria-hidden="true" />,
  [AppRoute.NEWS_INTELLIGENCE]: <Newspaper size={16} aria-hidden="true" />,
  [AppRoute.STOCK_RESEARCH]: <Compass size={16} aria-hidden="true" />,
  [AppRoute.ASSISTANT]: <MessageSquare size={16} aria-hidden="true" />,
  [AppRoute.STRATEGY_LAB]: <Zap size={16} aria-hidden="true" />,
  [AppRoute.PREDICTIONS]: <Check size={16} aria-hidden="true" />,
  [AppRoute.ANALYTICS]: <LineChart size={16} aria-hidden="true" />,
  [AppRoute.PROFILE]: <Settings size={16} aria-hidden="true" />,
  [AppRoute.CONFIG]: <SlidersHorizontal size={16} aria-hidden="true" />,
};

const MOBILE_ROUTE_ORDER: readonly AppRoute[] = [
  AppRoute.HOME,
  AppRoute.MARKET_INTELLIGENCE,
  AppRoute.TRADING_CALLS,
  AppRoute.OPTIONS,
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
