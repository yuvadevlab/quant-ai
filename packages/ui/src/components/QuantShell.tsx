"use client";

/**
 * @file packages/ui/src/components/QuantShell.tsx
 * @description Reusable application shell with sidebar navigation, topbar, and theme toggle.
 */

import type { ReactNode } from "react";
import { PanelLeft } from "lucide-react";
import { Button } from "@yuva-devlab/ui";

export interface QuantNavItem {
  readonly href: string;
  readonly label: string;
  readonly icon?: ReactNode;
}

export interface QuantShellProps {
  brandName: string;
  brandTagline: string;
  brandMark: string;
  navItems: readonly QuantNavItem[];
  activePath: string;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  collapseAriaLabel?: string;
  renderNavLink: (item: QuantNavItem, className: string) => ReactNode;
  sidebarFooter?: ReactNode;
  fillViewport?: boolean;
  topbarStart: ReactNode;
  topbarEnd: ReactNode;
  footerText: string;
  children: ReactNode;
}

export function QuantShell({
  brandName,
  brandTagline,
  brandMark,
  navItems,
  activePath,
  collapsed = false,
  onToggleCollapse,
  collapseAriaLabel = "Toggle sidebar",
  renderNavLink,
  sidebarFooter,
  fillViewport = false,
  topbarStart,
  topbarEnd,
  footerText,
  children,
}: QuantShellProps) {
  return (
    <div
      className={collapsed ? "qa-shell qa-shell-collapsed" : "qa-shell"}
    >
      <aside className="qa-sidebar">
        <div className="qa-brand">
          <div className="qa-brand-mark">{brandMark}</div>
          {!collapsed ? (
            <div className="qa-brand-copy">
              <div className="qa-brand-title">{brandName}</div>
              <div className="qa-brand-sub">{brandTagline}</div>
            </div>
          ) : null}
        </div>

        <nav className="qa-nav" aria-label={brandName}>
          {navItems.map((item) => {
            const active = activePath === item.href;
            const className = active
              ? "qa-nav-link qa-nav-link-active"
              : "qa-nav-link";
            return (
              <div key={item.href}>{renderNavLink(item, className)}</div>
            );
          })}
        </nav>

        {sidebarFooter ? (
          <div className="qa-sidebar-footer">{sidebarFooter}</div>
        ) : null}
      </aside>

      <div className={fillViewport ? "qa-main qa-main-fill" : "qa-main"}>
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

        <main
          className={
            fillViewport ? "qa-content qa-content-fill" : "qa-content"
          }
        >
          {children}
        </main>

        {!fillViewport ? (
          <footer className="qa-footer">{footerText}</footer>
        ) : null}
      </div>
    </div>
  );
}
