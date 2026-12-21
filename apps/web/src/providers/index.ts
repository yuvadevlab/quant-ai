/**
 * @file apps/web/src/providers/index.ts
 * @description Barrel export for client theme and auth providers.
 */

export { AuthProvider, useAuth } from "./auth/AuthProvider";
export type { AuthContextValue, AuthUser } from "./auth/auth-context";
export {
  ThemeMode,
  ThemeProvider,
  useTheme,
  type ThemeContextValue,
} from "./theme/ThemeProvider";
