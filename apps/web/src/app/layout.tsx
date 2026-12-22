/**
 * @file apps/web/src/app/layout.tsx
 * @description Root Next.js layout loading QuantAI styles and application shell.
 */

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { APP_BRAND_ID, formatThemeAttr } from "@quant-ai/shared-types";
import "@quant-ai/ui/styles.css";
import { QuantAppShell } from "@/features/shell/QuantAppShell";
import { UI_COPY } from "@/lib/ui-copy";
import { AuthProvider, ThemeMode, ThemeProvider } from "@/providers";

export const metadata: Metadata = {
  title: UI_COPY.brand.name,
  description: UI_COPY.brand.tagline,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-brand={APP_BRAND_ID} data-theme={formatThemeAttr(ThemeMode.LIGHT)}>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <QuantAppShell>{children}</QuantAppShell>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
