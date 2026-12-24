/**
 * @file packages/ui/src/components/QuantInsightCard.tsx
 * @description Featured insight hero card with kicker, headline, summary copy, and footer metadata.
 */

import type { ReactNode } from "react";

export interface QuantInsightMetaItem {
  readonly label: string;
  readonly value: string;
}

export interface QuantInsightCardProps {
  readonly kicker: string;
  readonly kickerIcon?: ReactNode;
  readonly title: string;
  readonly body: string;
  readonly meta?: readonly QuantInsightMetaItem[];
  readonly action?: ReactNode;
}

export function QuantInsightCard({
  kicker,
  kickerIcon,
  title,
  body,
  meta,
  action,
}: QuantInsightCardProps) {
  return (
    <section className="qa-insight-card">
      <div className="qa-insight-kicker">
        {kickerIcon}
        <span>{kicker}</span>
      </div>
      <h2 className="qa-insight-title">{title}</h2>
      <p className="qa-insight-copy">{body}</p>
      {meta && meta.length > 0 ? (
        <div className="qa-insight-foot">
          {meta.map((item) => (
            <div key={item.label} className="qa-insight-meta-item">
              <small>{item.label}</small>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
      ) : null}
      {action ? <div className="qa-insight-action">{action}</div> : null}
    </section>
  );
}
