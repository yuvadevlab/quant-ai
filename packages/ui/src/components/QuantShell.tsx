"use client";

/**
 * @file packages/ui/src/components/QuantShell.tsx
 * @description Reusable application shell with grouped sidebar, glass topbar, and responsive mobile bottom nav.
 */

import type { ReactNode } from "react";
import { PanelLeft } from "lucide-react";
import { Button } from "@yuva-devlab/ui";
import { QuantLegalFooter } from "./QuantLegalFooter";

export interface QuantNavItem {
  readonly href: string;
  readonly label: string;
  readonly shortLabel?: string;
  readonly icon?: ReactNode;
}

export interface QuantNavGroup {
  readonly key: string;
  readonly label?: string;
  readonly items: readonly QuantNavItem[];
}

export interface QuantShellProps {
  brandName: string;
  brandTagline: string;
  brandMark: ReactNode;
  navItems: readonly QuantNavItem[];
  navGroups?: readonly QuantNavGroup[];
  mobileNavItems?: readonly QuantNavItem[];
  mobileHeaderActions?: ReactNode;
  activePath: string;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  collapseAriaLabel?: string;
  renderNavLink: (item: QuantNavItem, className: string) => ReactNode;
  renderMobileNavLink?: (item: QuantNavItem, className: string) => ReactNode;
  sidebarFooter?: ReactNode;
  fillViewport?: boolean;
  topbarStart: ReactNode;
  topbarEnd: ReactNode;
  footerText: string;
  children: ReactNode;
}

function isRouteActive(activePath: string, href: string): boolean {
  return activePath === href || (href !== "/" && activePath.startsWith(`${href}/`));
}

export function QuantShell({
  brandName,
  brandTagline: _brandTagline,
  brandMark,
  navItems,
  navGroups,
  mobileNavItems,
  mobileHeaderActions,
  activePath,
  collapsed = false,
  onToggleCollapse,
  collapseAriaLabel = "Toggle sidebar",
  renderNavLink,
  renderMobileNavLink,
  sidebarFooter,
  fillViewport = false,
  topbarStart,
  topbarEnd,
  footerText,
  children,
}: QuantShellProps) {
  const groups: readonly QuantNavGroup[] =
    navGroups && navGroups.length > 0 ? navGroups : [{ key: "default", items: navItems }];

  const mobileItems =
    mobileNavItems && mobileNavItems.length > 0 ? mobileNavItems : navItems.slice(0, 5);

  return (
    <div className={collapsed ? "qa-shell qa-shell-collapsed" : "qa-shell"}>
      <aside className="qa-sidebar">
        <div className="qa-brand">
          <div className="qa-brand-mark">{brandMark}</div>
          {!collapsed ? <div className="qa-brand-title">{brandName}</div> : null}
        </div>

        <nav className="qa-nav" aria-label={brandName}>
          {groups.map((group) => (
            <div key={group.key} className="qa-nav-group">
              {group.label && !collapsed ? (
                <div className="qa-nav-group-label">{group.label}</div>
              ) : null}
              {group.items.map((item) => {
                const active = isRouteActive(activePath, item.href);
                const className = active ? "qa-nav-link qa-nav-link-active" : "qa-nav-link";
                return <div key={item.href}>{renderNavLink(item, className)}</div>;
              })}
            </div>
          ))}
        </nav>

        {sidebarFooter ? <div className="qa-sidebar-footer">{sidebarFooter}</div> : null}
      </aside>

      <div className={fillViewport ? "qa-main qa-main-fill" : "qa-main"}>
        <div className="qa-mobile-header">
          <div className="qa-mobile-brand">
            <div className="qa-brand-mark">{brandMark}</div>
            <span className="qa-brand-title">{brandName}</span>
          </div>
          {mobileHeaderActions ? (
            <div className="qa-mobile-actions">{mobileHeaderActions}</div>
          ) : null}
        </div>

        <header className="qa-topbar">
          <div className="qa-topbar-start">
            {onToggleCollapse ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="qa-collapse-btn"
                onClick={onToggleCollapse}
                aria-label={collapseAriaLabel}
                aria-expanded={!collapsed}
              >
                <PanelLeft size={16} aria-hidden="true" />
              </Button>
            ) : null}
            {topbarStart}
          </div>
          {topbarEnd}
        </header>

        <main className={fillViewport ? "qa-content qa-content-fill" : "qa-content"}>
          {children}
        </main>

        <QuantLegalFooter appName={brandName} disclaimer={footerText} />
      </div>

      {mobileItems.length > 0 && renderMobileNavLink ? (
        <nav className="qa-mobile-nav" aria-label={brandName}>
          {mobileItems.map((item) => {
            const active = isRouteActive(activePath, item.href);
            const className = active
              ? "qa-mobile-nav-link qa-mobile-nav-link-active"
              : "qa-mobile-nav-link";
            return <div key={item.href}>{renderMobileNavLink(item, className)}</div>;
          })}
        </nav>
      ) : null}
    </div>
  );
}
