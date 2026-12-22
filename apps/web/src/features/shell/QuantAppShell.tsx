"use client";

/**
 * @file apps/web/src/features/shell/QuantAppShell.tsx
 * @description Client shell adapter routing public SEO pages without authenticated shell or API polling.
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
import { AppRoute, DataFreshness, PublicRoute, QuantBadgeVariant } from "@quant-ai/shared-types";
import { Avatar, AvatarFallback, QuantBadge, QuantLogo, QuantShell } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { useLiveStatus } from "@/lib/use-live-status";
import { useAuth } from "@/providers";
import {
  getMarketSessionSnapshot,
  MarketSessionStatus,
  type MarketSessionSnapshot,
} from "./market-session";

const SIDEBAR_STORAGE_KEY = "quantai-sidebar-collapsed";
const PUBLIC_ROUTE_SET = new Set<string>(Object.values(PublicRoute));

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
  // Return early so public SEO pages never trigger useLiveStatus() polling or auth shell hooks.
  if (PUBLIC_ROUTE_SET.has(pathname)) {
    return <>{children}</>;
  }
  return <AuthenticatedQuantShell pathname={pathname}>{children}</AuthenticatedQuantShell>;
}

function AuthenticatedQuantShell({
  pathname,
  children,
}: {
  readonly pathname: string;
  readonly children: ReactNode;
}) {
  const { user } = useAuth();
  const live = useLiveStatus();
  const [collapsed, setCollapsed] = useState(false);
  const [session, setSession] = useState<MarketSessionSnapshot | null>(null);
  const [expiryIndex, setExpiryIndex] = useState(0);
  const [pauseExpiry, setPauseExpiry] = useState(false);

  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      if (window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true") {
        setCollapsed(true);
      }
      setSession(getMarketSessionSnapshot());
    }, 0);
    const clockTimer = window.setInterval(() => {
      setSession(getMarketSessionSnapshot());
    }, 30_000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(clockTimer);
    };
  }, []);

  useEffect(() => {
    if (pauseExpiry) return;
    const rotateTimer = window.setInterval(() => {
      setExpiryIndex((prev) => prev + 1);
    }, 4_000);
    return () => window.clearInterval(rotateTimer);
  }, [pauseExpiry]);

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
      brandMark={<QuantLogo size={28} />}
      collapsed={collapsed}
      fillViewport={pathname === AppRoute.ASSISTANT || pathname === AppRoute.PREDICTIONS}
      onToggleCollapse={handleToggleCollapse}
      navItems={UI_COPY.nav.map((item) => ({
        href: item.route,
        label: item.label,
        icon: NAV_ICONS[item.route],
      }))}
      activePath={pathname}
      renderNavLink={(item, className) => (
        <Link href={item.href} className={className} title={collapsed ? item.label : undefined}>
          {item.icon}
          {!collapsed ? <span>{item.label}</span> : null}
        </Link>
      )}
      sidebarFooter={
        <Link
          href={AppRoute.PROFILE}
          title={collapsed ? profileName : undefined}
          className={isProfileActive ? "qa-profile-link qa-profile-link-active" : "qa-profile-link"}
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
      topbarStart={
        session ? (
          <span className="qa-session-pill">
            <span
              className={`qa-session-dot ${
                session.status === MarketSessionStatus.OPEN
                  ? "qa-session-dot-open"
                  : session.status === MarketSessionStatus.PRE_OPEN
                    ? "qa-session-dot-pre"
                    : "qa-session-dot-closed"
              }`}
              aria-hidden="true"
            />
            <span>
              {session.status === MarketSessionStatus.OPEN
                ? UI_COPY.topbar.sessionOpen
                : session.status === MarketSessionStatus.PRE_OPEN
                  ? UI_COPY.topbar.sessionPreOpen
                  : UI_COPY.topbar.sessionClosed}
            </span>
            <span className="qa-session-clock">· {session.istClock}</span>
          </span>
        ) : null
      }
      topbarEnd={
        <div className="qa-topbar-strip">
          {session && session.expiries.length > 0
            ? (() => {
                const activeExpiry = session.expiries[expiryIndex % session.expiries.length];
                if (!activeExpiry) return null;
                return (
                  <span
                    className="qa-expiry-badge"
                    onMouseEnter={() => setPauseExpiry(true)}
                    onMouseLeave={() => setPauseExpiry(false)}
                  >
                    <QuantBadge>
                      <span key={activeExpiry.symbol} className="qa-expiry-slide">
                        {activeExpiry.symbol} {UI_COPY.topbar.expiryLabel}{" "}
                        {activeExpiry.weekdayLabel} ·{" "}
                        {activeExpiry.daysLeft === 0
                          ? UI_COPY.topbar.expiryToday
                          : `${activeExpiry.daysLeft}d`}
                      </span>
                    </QuantBadge>
                  </span>
                );
              })()
            : null}
          <QuantBadge variant={QuantBadgeVariant.ACCENT}>
            {UI_COPY.liveAnalysis.freshnessLabel}: {statusLabel}
          </QuantBadge>
        </div>
      }
      footerText={UI_COPY.footer.disclaimer}
    >
      {children}
    </QuantShell>
  );
}
