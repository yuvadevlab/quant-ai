"use client";

/**
 * @file apps/web/src/features/shell/QuantAppShell.tsx
 * @description Client shell adapter with grouped sidebar, mobile bottom nav, and early exit on public SEO routes.
 */

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Settings, Sun } from "lucide-react";
import { AppRoute, PublicRoute } from "@quant-ai/shared-types";
import {
  Avatar,
  AvatarFallback,
  QuantBadge,
  QuantButton,
  QuantLogo,
  QuantShell,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { useLiveStatus } from "@/lib/use-live-status";
import { LiveDataProvider, ThemeMode, useAuth, useTheme } from "@/providers";
import { LiveStatusControls } from "./LiveStatusControls";
import {
  getMarketSessionSnapshot,
  MarketSessionStatus,
  type MarketSessionSnapshot,
} from "./market-session";
import { buildMobileNavItems, buildNavGroups, buildNavItems } from "./shell-nav-config";
import { SystemStatusNotices } from "./SystemStatusNotices";
import { getLiveStatusDisplay } from "./live-status-display";

const SIDEBAR_STORAGE_KEY = "quant-ai-sidebar-collapsed";
const PUBLIC_ROUTE_SET = new Set<string>(Object.values(PublicRoute));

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
  return (
    <LiveDataProvider>
      <AuthenticatedQuantShellInner pathname={pathname}>{children}</AuthenticatedQuantShellInner>
    </LiveDataProvider>
  );
}

function AuthenticatedQuantShellInner({
  pathname,
  children,
}: {
  readonly pathname: string;
  readonly children: ReactNode;
}) {
  const { user } = useAuth();
  const { mode, toggleMode } = useTheme();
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

  const statusDisplay = getLiveStatusDisplay(live);

  return (
    <QuantShell
      brandName={UI_COPY.brand.name}
      brandTagline={UI_COPY.brand.tagline}
      brandMark={<QuantLogo size={28} />}
      collapsed={collapsed}
      fillViewport={pathname === AppRoute.ASSISTANT || pathname === AppRoute.PREDICTIONS}
      onToggleCollapse={handleToggleCollapse}
      navItems={buildNavItems()}
      navGroups={buildNavGroups()}
      mobileNavItems={buildMobileNavItems()}
      mobileHeaderActions={
        <>
          <QuantButton
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleMode}
            aria-label={
              mode === ThemeMode.LIGHT ? UI_COPY.theme.toggleToDark : UI_COPY.theme.toggleToLight
            }
          >
            {mode === ThemeMode.LIGHT ? (
              <Moon size={16} aria-hidden="true" />
            ) : (
              <Sun size={16} aria-hidden="true" />
            )}
          </QuantButton>
          <QuantButton type="button" variant="ghost" size="icon" asChild>
            <Link href={AppRoute.PROFILE} aria-label={UI_COPY.profile.sidebarLabel}>
              <Settings size={16} aria-hidden="true" />
            </Link>
          </QuantButton>
        </>
      }
      activePath={pathname}
      renderNavLink={(item, className) => (
        <Link href={item.href} className={className} title={collapsed ? item.label : undefined}>
          {item.icon}
          {!collapsed ? <span>{item.label}</span> : null}
        </Link>
      )}
      renderMobileNavLink={(item, className) => (
        <Link href={item.href} className={className}>
          {item.icon}
          <span>{item.shortLabel ?? item.label}</span>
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
          <LiveStatusControls />
          <QuantBadge variant={statusDisplay.variant}>
            {UI_COPY.liveAnalysis.freshnessLabel}: {statusDisplay.label}
          </QuantBadge>
        </div>
      }
      footerText={UI_COPY.footer.disclaimer}
    >
      <SystemStatusNotices
        loading={live.loading}
        apiReachable={live.apiReachable}
        freshness={live.freshness}
      />
      {children}
    </QuantShell>
  );
}
