/**
 * @file packages/ui/src/components/QuantBadge.tsx
 * @description Semantic pill badge wrapping @yuva-devlab/ui Badge.
 */

import type { ReactNode } from "react";
import { QuantBadgeVariant } from "@quant-ai/shared-types";
import { Badge } from "@yuva-devlab/ui";

export interface QuantBadgeProps {
  children: ReactNode;
  variant?: QuantBadgeVariant;
}

const BADGE_CLASS_BY_VARIANT: Record<QuantBadgeVariant, string> = {
  [QuantBadgeVariant.DEFAULT]: "qa-badge",
  [QuantBadgeVariant.ACCENT]: "qa-badge qa-badge-accent",
  [QuantBadgeVariant.INFO]: "qa-badge qa-badge-info",
  [QuantBadgeVariant.WARNING]: "qa-badge qa-badge-warning",
  [QuantBadgeVariant.SUCCESS]: "qa-badge qa-badge-success",
  [QuantBadgeVariant.DANGER]: "qa-badge qa-badge-danger",
};

export function QuantBadge({ children, variant = QuantBadgeVariant.DEFAULT }: QuantBadgeProps) {
  return (
    <Badge variant="outline" className={BADGE_CLASS_BY_VARIANT[variant]}>
      {children}
    </Badge>
  );
}
