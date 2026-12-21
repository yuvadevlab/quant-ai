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

export function QuantBadge({
  children,
  variant = QuantBadgeVariant.DEFAULT,
}: QuantBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={
        variant === QuantBadgeVariant.ACCENT
          ? "qa-badge qa-badge-accent"
          : "qa-badge"
      }
    >
      {children}
    </Badge>
  );
}
