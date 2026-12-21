"use client";

/**
 * @file apps/web/src/features/shell/QuantAppShell.tsx
 * @description Client shell adapter binding Next.js routing, profile link, and live data status.
 */

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  FlaskConical,
  MessageSquare,
  Settings,
  Sigma,
  Target,
} from "lucide-react";
import {
  AppRoute,
  DataFreshness,
  QuantBadgeVariant,
} from "@quant-ai/shared-types";
import {
  Avatar,
  AvatarFallback,
  QuantBadge,
  QuantShell,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { useLiveStatus } from "@/lib/use-live-status";
import { useAuth } from "@/providers";

const SIDEBAR_STORAGE_KEY = "quantai-sidebar-collapsed";

const NAV_ICONS: Record<AppRoute, ReactNode> = {
  [AppRoute.HOME]: <Activity size={16} aria-hidden="true" />,
  [AppRoute.PREDICTIONS]: <Target size={16} aria-hidden="true" />,
  [AppRoute.ANALYTICS]: <BarChart3 size={16} aria-hidden="true" />,
  [AppRoute.ASSISTANT]: <MessageSquare size={16} aria-hidden="true" />,
  [AppRoute.CONFIG]: <Settings size={16} aria-hidden="true" />,
  [AppRoute.OPTIONS]: <Sigma size={16} aria-hidden="true" />,
  [AppRoute.STRATEGY_LAB]: <FlaskConical size={16} aria-hidden="true" />,
  [AppRoute.PROFILE]: null,
};

export interface QuantAppShellProps {
  children: ReactNode;
}

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "Q"
  );
}

export function QuantAppShell({ children }: QuantAppShellProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const live = useLiveStatus();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true") {
      setCollapsed(true);
    }
  }, []);

  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      return next;
    });
  };

  const profileName = user?.name ?? UI_COPY.profile.sidebarLabel;
  const profileSub = user?.email ?? UI_COPY.profile.sidebarSub;
  const isProfileActive = pathname === AppRoute.PROFILE;

  const statusLabel = live.loading
    ? UI_COPY.freshness[DataFreshness.UNAVAILABLE]
    : !live.apiReachable
      ? UI_COPY.liveStatus.apiOffline
      : live.freshness === DataFreshness.UNAVAILABLE
        ? UI_COPY.liveStatus.providerNotConnected
        : UI_COPY.freshness[live.freshness];

  return (
    <QuantShell
      brandName={UI_COPY.brand.name}
      brandTagline={UI_COPY.brand.tagline}
      brandMark="Q"
      collapsed={collapsed}
      fillViewport={pathname === AppRoute.ASSISTANT}
      onToggleCollapse={handleToggleCollapse}
      navItems={UI_COPY.nav.map((item) => ({
        href: item.route,
        label: item.label,
        icon: NAV_ICONS[item.route],
      }))}
      activePath={pathname}
      renderNavLink={(item, className) => (
        <Link
          href={item.href}
          className={className}
          title={collapsed ? item.label : undefined}
        >
          {item.icon}
          {!collapsed ? <span>{item.label}</span> : null}
        </Link>
      )}
      sidebarFooter={
        <Link
          href={AppRoute.PROFILE}
          title={collapsed ? profileName : undefined}
          className={
            isProfileActive
              ? "qa-profile-link qa-profile-link-active"
              : "qa-profile-link"
          }
        >
          <Avatar className="qa-profile-avatar">
            <AvatarFallback>{getInitials(profileName)}</AvatarFallback>
          </Avatar>
          {!collapsed ? (
            <div className="qa-profile-copy">
              <span className="qa-profile-name">{profileName}</span>
              <span className="qa-profile-sub">{profileSub}</span>
            </div>
          ) : null}
        </Link>
      }
      topbarStart={<QuantBadge>{UI_COPY.brand.researchBadge}</QuantBadge>}
      topbarEnd={
        <QuantBadge variant={QuantBadgeVariant.ACCENT}>
          {UI_COPY.liveAnalysis.freshnessLabel}: {statusLabel}
        </QuantBadge>
      }
      footerText={UI_COPY.footer.disclaimer}
    >
      {children}
    </QuantShell>
  );
}
