"use client";

/**
 * @file apps/web/src/providers/theme/theme-context.ts
 * @description Theme mode enum, context, and consumer hook for QuantAI.
 */

import { createContext, useContext } from "react";

export enum ThemeMode {
  LIGHT = "light",
  DARK = "dark",
}

export interface ThemeContextValue {
  readonly mode: ThemeMode;
  readonly setMode: (next: ThemeMode) => void;
  readonly toggleMode: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}
