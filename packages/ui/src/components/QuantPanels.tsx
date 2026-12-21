/**
 * @file packages/ui/src/components/QuantPanels.tsx
 * @description Empty-state and formatted code-block panel components.
 */

import type { ReactNode } from "react";

export interface QuantEmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function QuantEmptyState({
  title,
  description,
  action,
}: QuantEmptyStateProps) {
  return (
    <section className="qa-empty">
      <h2 className="qa-empty-title">{title}</h2>
      <p className="qa-empty-desc">{description}</p>
      {action}
    </section>
  );
}

export interface QuantCodeBlockProps {
  content: string;
}

export function QuantCodeBlock({ content }: QuantCodeBlockProps) {
  return <pre className="qa-code">{content}</pre>;
}
