"use client";

/**
 * @file apps/web/src/features/shell/QuantAppShell.tsx
 * @description Client shell adapter binding Next.js routing and persisted theme state.
 */

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DataFreshness,
  QuantBadgeVariant,
  StorageKey,
} from "@quant-ai/shared-types";
import { QuantBadge, QuantShell } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

export interface QuantAppShellProps {
  children: ReactNode;
}

export function QuantAppShell({ children }: QuantAppShellProps) {
  const pathname = usePathname();
  const [mode, setMode] = useState<"light" | "dark">("light");

  useEffect(() => {
    const saved = window.localStorage.getItem(StorageKey.THEME);
    const initial = saved === "dark" ? "dark" : "light";
    setMode(initial);
    document.documentElement.setAttribute("data-brand", "quantai");
    document.documentElement.setAttribute("data-theme", `quantai-${initial}`);
  }, []);

  const handleToggleTheme = () => {
    const next = mode === "light" ? "dark" : "light";
    setMode(next);
    window.localStorage.setItem(StorageKey.THEME, next);
    document.documentElement.setAttribute("data-theme", `quantai-${next}`);
  };

  return (
    <QuantShell
      brandName={UI_COPY.brand.name}
      brandTagline={UI_COPY.brand.tagline}
      brandMark="Q"
      navItems={UI_COPY.nav.map((item) => ({
        href: item.route,
        label: item.label,
      }))}
      activePath={pathname}
      renderNavLink={(item, className) => (
        <Link href={item.href} className={className}>
          {item.label}
        </Link>
      )}
      themeMode={mode}
      themeLabel={
        mode === "light" ? UI_COPY.theme.darkLabel : UI_COPY.theme.lightLabel
      }
      themeAriaLabel={
        mode === "light"
          ? UI_COPY.theme.toggleToDark
          : UI_COPY.theme.toggleToLight
      }
      onToggleTheme={handleToggleTheme}
      topbarStart={<QuantBadge>{UI_COPY.brand.researchBadge}</QuantBadge>}
      topbarEnd={
        <QuantBadge variant={QuantBadgeVariant.ACCENT}>
          {UI_COPY.liveAnalysis.freshnessLabel}:{" "}
          {UI_COPY.freshness[DataFreshness.UNAVAILABLE]}
        </QuantBadge>
      }
      footerText={UI_COPY.footer.disclaimer}
    >
      {children}
    </QuantShell>
  );
}
