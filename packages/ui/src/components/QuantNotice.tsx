/**
 * @file packages/ui/src/components/QuantNotice.tsx
 * @description Inline status and data-freshness notice wrapping @yuva-devlab/ui Alert.
 */

import type { ReactNode } from "react";
import { Alert } from "@yuva-devlab/ui";

export interface QuantNoticeProps {
  message: string;
  trailing?: ReactNode;
}

export function QuantNotice({ message, trailing }: QuantNoticeProps) {
  return (
    <Alert className="qa-notice" role="status">
      <span>{message}</span>
      {trailing}
    </Alert>
  );
}
