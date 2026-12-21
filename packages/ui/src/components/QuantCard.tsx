/**
 * @file packages/ui/src/components/QuantCard.tsx
 * @description Semantic metric card and responsive grid components.
 */

import type { ReactNode } from "react";

export interface QuantCardProps {
  label: string;
  value?: string;
  meta?: string;
  children?: ReactNode;
}

export function QuantCard({ label, value, meta, children }: QuantCardProps) {
  return (
    <article className="qa-card">
      <span className="qa-card-label">{label}</span>
      {value !== undefined ? (
        <span className="qa-card-value">{value}</span>
      ) : null}
      {meta !== undefined ? <span className="qa-card-meta">{meta}</span> : null}
      {children}
    </article>
  );
}

export interface QuantCardGridProps {
  children: ReactNode;
}

export function QuantCardGrid({ children }: QuantCardGridProps) {
  return <div className="qa-grid">{children}</div>;
}
