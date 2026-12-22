/**
 * @file packages/ui/src/components/QuantTablePageContainer.tsx
 * @description Viewport-filling layout container keeping page header and toolbar pinned while the table scrolls.
 */

import type { ReactNode } from "react";
import { cn } from "@yuva-devlab/ui";

export interface QuantTablePageContainerProps {
  header: ReactNode;
  children: ReactNode;
  className?: string;
}

export function QuantTablePageContainer({
  header,
  children,
  className,
}: QuantTablePageContainerProps) {
  return (
    <div className={cn("qa-table-page-container", className)}>
      <div className="qa-table-page-header">{header}</div>
      <div className="qa-table-page-body">{children}</div>
    </div>
  );
}
