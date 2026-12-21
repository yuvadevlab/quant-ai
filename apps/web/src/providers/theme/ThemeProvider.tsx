"use client";

/**
 * @file apps/web/src/providers/theme/ThemeProvider.tsx
 * @description Shared light/dark theme context synchronized with localStorage and root data attributes.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { StorageKey } from "@quant-ai/shared-types";

export enum ThemeMode {
  LIGHT = "light",
  DARK = "dark",
}

export interface ThemeContextValue {
  readonly mode: ThemeMode;
  readonly setMode: (next: ThemeMode) => void;
  readonly toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(ThemeMode.LIGHT);

  useEffect(() => {
    const saved = window.localStorage.getItem(StorageKey.THEME);
    const initial =
      saved === ThemeMode.DARK ? ThemeMode.DARK : ThemeMode.LIGHT;
    setModeState(initial);
    document.documentElement.setAttribute("data-brand", "quantai");
    document.documentElement.setAttribute("data-theme", `quantai-${initial}`);
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    window.localStorage.setItem(StorageKey.THEME, next);
    document.documentElement.setAttribute("data-theme", `quantai-${next}`);
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((prev) => {
      const next = prev === ThemeMode.LIGHT ? ThemeMode.DARK : ThemeMode.LIGHT;
      window.localStorage.setItem(StorageKey.THEME, next);
      document.documentElement.setAttribute("data-theme", `quantai-${next}`);
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, setMode, toggleMode }),
    [mode, setMode, toggleMode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}
