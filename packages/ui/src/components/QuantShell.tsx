"use client";

/**
 * @file packages/ui/src/components/QuantShell.tsx
 * @description Reusable application shell with sidebar navigation, topbar, and theme toggle.
 */

import type { ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@yuva-devlab/ui";

export interface QuantNavItem {
  readonly href: string;
  readonly label: string;
}

export interface QuantShellProps {
  brandName: string;
  brandTagline: string;
  brandMark: string;
  navItems: readonly QuantNavItem[];
  activePath: string;
  renderNavLink: (item: QuantNavItem, className: string) => ReactNode;
  themeMode: "light" | "dark";
  themeLabel: string;
  themeAriaLabel: string;
  onToggleTheme: () => void;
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
  renderNavLink,
  themeMode,
  themeLabel,
  themeAriaLabel,
  onToggleTheme,
  topbarStart,
  topbarEnd,
  footerText,
  children,
}: QuantShellProps) {
  return (
    <div className="qa-shell">
      <aside className="qa-sidebar">
        <div className="qa-brand">
          <div className="qa-brand-mark">{brandMark}</div>
          <div>
            <div className="qa-brand-title">{brandName}</div>
            <div className="qa-brand-sub">{brandTagline}</div>
          </div>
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

        <div className="qa-sidebar-footer">
          <Button
            type="button"
            variant="outline"
            className="qa-theme-btn"
            onClick={onToggleTheme}
            aria-label={themeAriaLabel}
          >
            {themeMode === "light" ? <Moon size={14} /> : <Sun size={14} />}
            <span>{themeLabel}</span>
          </Button>
        </div>
      </aside>

      <div className="qa-main">
        <header className="qa-topbar">
          {topbarStart}
          {topbarEnd}
        </header>

        <main className="qa-content">{children}</main>

        <footer className="qa-footer">{footerText}</footer>
      </div>
    </div>
  );
}
