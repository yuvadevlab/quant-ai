/**
 * @file packages/ui/src/components/QuantBadge.tsx
 * @description Semantic pill badge component.
 */

import type { ReactNode } from "react";

export enum QuantBadgeVariant {
  DEFAULT = "default",
  ACCENT = "accent",
}

export interface QuantBadgeProps {
  children: ReactNode;
  variant?: QuantBadgeVariant;
}

export function QuantBadge({
  children,
  variant = QuantBadgeVariant.DEFAULT,
}: QuantBadgeProps) {
  const className =
    variant === QuantBadgeVariant.ACCENT
      ? "qa-badge qa-badge-accent"
      : "qa-badge";
  return <span className={className}>{children}</span>;
}
