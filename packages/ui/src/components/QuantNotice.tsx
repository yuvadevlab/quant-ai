/**
 * @file packages/ui/src/components/QuantNotice.tsx
 * @description Inline status and data-freshness notice component.
 */

import type { ReactNode } from "react";

export interface QuantNoticeProps {
  message: string;
  trailing?: ReactNode;
}

export function QuantNotice({ message, trailing }: QuantNoticeProps) {
  return (
    <div className="qa-notice" role="status">
      <span>{message}</span>
      {trailing}
    </div>
  );
}
