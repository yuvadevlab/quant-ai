/**
 * @file packages/ui/src/components/QuantPageHeader.tsx
 * @description Standard page heading and subtitle component wrapping @yuva-devlab/ui Heading and Text.
 */

import type { ReactNode } from "react";
import { Heading, Text } from "@yuva-devlab/ui";

export interface QuantPageHeaderProps {
  title: string;
  subtitle: string;
  eyebrow?: string;
  meta?: ReactNode;
  action?: ReactNode;
}

export function QuantPageHeader({ title, subtitle, eyebrow, meta, action }: QuantPageHeaderProps) {
  return (
    <section className="qa-page-header-row">
      <div className="qa-page-header">
        {eyebrow ? <span className="qa-page-eyebrow">{eyebrow}</span> : null}
        <Heading as="h1" size="h2" className="qa-page-title">
          {title}
        </Heading>
        <Text variant="body-sm" color="muted" className="qa-page-subtitle">
          {subtitle}
        </Text>
      </div>
      {meta || action ? (
        <div className="qa-page-header-end">
          {meta ? <span className="qa-heading-meta">{meta}</span> : null}
          {action}
        </div>
      ) : null}
    </section>
  );
}
