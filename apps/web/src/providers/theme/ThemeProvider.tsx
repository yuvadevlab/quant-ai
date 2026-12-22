"use client";

/**
 * @file apps/web/src/providers/theme/ThemeProvider.tsx
 * @description Shared light/dark theme context synchronized with localStorage and root data attributes.
 */

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { APP_BRAND_ID, DomAttribute, StorageKey, formatThemeAttr } from "@quant-ai/shared-types";
import { ThemeContext, ThemeMode, type ThemeContextValue } from "./theme-context";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(ThemeMode.LIGHT);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = window.localStorage.getItem(StorageKey.THEME);
      const initial = saved === ThemeMode.DARK ? ThemeMode.DARK : ThemeMode.LIGHT;
      setModeState(initial);
      document.documentElement.setAttribute(DomAttribute.DATA_BRAND, APP_BRAND_ID);
      document.documentElement.setAttribute(DomAttribute.DATA_THEME, formatThemeAttr(initial));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    window.localStorage.setItem(StorageKey.THEME, next);
    document.documentElement.setAttribute(DomAttribute.DATA_THEME, formatThemeAttr(next));
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((prev) => {
      const next = prev === ThemeMode.LIGHT ? ThemeMode.DARK : ThemeMode.LIGHT;
      window.localStorage.setItem(StorageKey.THEME, next);
      document.documentElement.setAttribute(DomAttribute.DATA_THEME, formatThemeAttr(next));
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, setMode, toggleMode }),
    [mode, setMode, toggleMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
