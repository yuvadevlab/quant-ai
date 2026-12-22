"use client";

/**
 * @file apps/web/src/features/marketing/components/MarketingShell.tsx
 * @description Public SEO header with fin-ai proportioned height, active nav highlight, theme toggle, and SEBI disclaimer footer.
 */

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { AppRoute, PublicRoute } from "@quant-ai/shared-types";
import { QuantButton, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { ThemeMode, useTheme } from "@/providers";

export function MarketingShell({ children }: { readonly children: ReactNode }) {
  const pathname = usePathname();
  const { mode, toggleMode } = useTheme();
  const copy = UI_COPY.marketing;
  const isDark = mode === ThemeMode.DARK;

  return (
    <div className="qa-mkt-shell">
      <header className="qa-mkt-header" role="banner">
        <div className="qa-mkt-header-inner">
          <Link href={PublicRoute.WELCOME} className="qa-mkt-brand">
            <span className="qa-mkt-mark" aria-hidden="true">
              Q
            </span>
            <Text variant="body-sm" className="qa-mkt-brand-name">
              {UI_COPY.brand.name}
            </Text>
          </Link>

          <nav className="qa-mkt-nav" aria-label="Public navigation">
            {copy.nav.map((item) => {
              const isActive = pathname === item.route;
              return (
                <Link
                  key={item.route}
                  href={item.route}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    isActive ? "qa-mkt-nav-link qa-mkt-nav-link-active" : "qa-mkt-nav-link"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="qa-mkt-actions">
            <QuantButton
              variant="outline"
              size="icon"
              onClick={toggleMode}
              aria-label={isDark ? UI_COPY.theme.toggleToLight : UI_COPY.theme.toggleToDark}
              title={isDark ? UI_COPY.theme.lightLabel : UI_COPY.theme.darkLabel}
            >
              {isDark ? (
                <Sun size={15} aria-hidden="true" />
              ) : (
                <Moon size={15} aria-hidden="true" />
              )}
            </QuantButton>
            <QuantButton size="sm" asChild>
              <Link href={AppRoute.HOME}>{copy.ctaPrimary}</Link>
            </QuantButton>
          </div>
        </div>
      </header>
      <main className="qa-mkt-main">{children}</main>
      <footer className="qa-mkt-footer">
        <Text variant="body-sm" color="muted">
          {UI_COPY.footer.disclaimer}
        </Text>
      </footer>
    </div>
  );
}
