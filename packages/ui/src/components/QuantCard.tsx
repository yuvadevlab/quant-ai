/**
 * @file packages/ui/src/components/QuantCard.tsx
 * @description Semantic metric card and responsive grid wrapping @yuva-devlab/ui Card.
 */

import type { ReactNode } from "react";
import { Card, cn } from "@yuva-devlab/ui";

export type QuantValueTone = "positive" | "negative" | "neutral";

export interface QuantCardProps {
  label?: string;
  value?: string;
  valueTone?: QuantValueTone;
  meta?: string;
  metaTone?: QuantValueTone;
  hint?: string;
  badge?: ReactNode;
  trailing?: ReactNode;
  children?: ReactNode;
  className?: string;
}

function toneClass(tone?: QuantValueTone): string {
  if (tone === "positive") return " qa-value-positive";
  if (tone === "negative") return " qa-value-negative";
  if (tone === "neutral") return " qa-value-neutral";
  return "";
}

export function QuantCard({
  label,
  value,
  valueTone,
  meta,
  metaTone,
  hint,
  badge,
  trailing,
  children,
  className,
}: QuantCardProps) {
  return (
    <Card className={cn("qa-card", className)}>
      {badge !== undefined ? (
        <div className="qa-card-head">
          <div className="qa-card-titles">
            {label !== undefined ? <span className="qa-card-label">{label}</span> : null}
            {meta !== undefined ? (
              <span className={`qa-card-meta${toneClass(metaTone)}`}>{meta}</span>
            ) : null}
          </div>
          {badge}
        </div>
      ) : trailing !== undefined ? (
        <>
          <div className="qa-card-top">
            {label !== undefined ? <span className="qa-card-label">{label}</span> : null}
            {trailing}
          </div>
          <div className="qa-card-value-row">
            {value !== undefined ? (
              <span className={`qa-card-value${toneClass(valueTone)}`}>{value}</span>
            ) : null}
            {meta !== undefined ? (
              <span className={`qa-card-meta${toneClass(metaTone)}`}>{meta}</span>
            ) : null}
          </div>
        </>
      ) : (
        <>
          {label !== undefined ? <span className="qa-card-label">{label}</span> : null}
          {value !== undefined ? (
            <span className={`qa-card-value${toneClass(valueTone)}`}>{value}</span>
          ) : null}
          {meta !== undefined ? (
            <span className={`qa-card-meta${toneClass(metaTone)}`}>{meta}</span>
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
