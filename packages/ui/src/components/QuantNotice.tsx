/**
 * @file packages/ui/src/components/QuantNotice.tsx
 * @description Inline status and data-freshness notice wrapping @yuva-devlab/ui Alert.
 */

import type { ReactNode } from "react";
import { Alert } from "@yuva-devlab/ui";

/** Props for an accessible inline service, data, or form status message. */
export interface QuantNoticeProps {
  message: string;
  trailing?: ReactNode;
  role?: "alert" | "status";
  severity?: "info" | "warning" | "error";
}

/** Renders a DevLab alert with QuantAI severity colors. */
export function QuantNotice({ message, trailing, role, severity = "info" }: QuantNoticeProps) {
  return (
    <Alert className={`qa-notice qa-notice-${severity}`} role={role ?? "status"}>
      <span>{message}</span>
      {trailing}
    </Alert>
  );
}
