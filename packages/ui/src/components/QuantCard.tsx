/**
 * @file packages/ui/src/components/QuantCard.tsx
 * @description Semantic metric card and responsive grid wrapping @yuva-devlab/ui Card.
 */

import type { ReactNode } from "react";
import { Card } from "@yuva-devlab/ui";

export interface QuantCardProps {
  label?: string;
  value?: string;
  meta?: string;
  hint?: string;
  badge?: ReactNode;
  children?: ReactNode;
}

export function QuantCard({
  label,
  value,
  meta,
  hint,
  badge,
  children,
}: QuantCardProps) {
  return (
    <Card className="qa-card">
      {badge !== undefined ? (
        <div className="qa-card-head">
          <div className="qa-card-titles">
            {label !== undefined ? (
              <span className="qa-card-label">{label}</span>
            ) : null}
            {meta !== undefined ? (
              <span className="qa-card-meta">{meta}</span>
            ) : null}
          </div>
          {badge}
        </div>
      ) : (
        <>
          {label !== undefined ? (
            <span className="qa-card-label">{label}</span>
          ) : null}
          {value !== undefined ? (
            <span className="qa-card-value">{value}</span>
          ) : null}
          {meta !== undefined ? (
            <span className="qa-card-meta">{meta}</span>
          ) : null}
        </>
      )}
      {hint !== undefined ? <span className="qa-hint">{hint}</span> : null}
      {children}
    </Card>
  );
}

export interface QuantCardGridProps {
  children: ReactNode;
}

export function QuantCardGrid({ children }: QuantCardGridProps) {
  return <div className="qa-grid">{children}</div>;
}
