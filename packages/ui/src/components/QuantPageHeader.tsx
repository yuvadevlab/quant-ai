/**
 * @file packages/ui/src/components/QuantPageHeader.tsx
 * @description Standard page heading and subtitle component wrapping @yuva-devlab/ui Heading and Text.
 */

import type { ReactNode } from "react";
import { Heading, Text } from "@yuva-devlab/ui";

export interface QuantPageHeaderProps {
  title: string;
  subtitle: string;
  action?: ReactNode;
}

export function QuantPageHeader({
  title,
  subtitle,
  action,
}: QuantPageHeaderProps) {
  return (
    <section className="qa-page-header-row">
      <div className="qa-page-header">
        <Heading as="h1" size="h2" className="qa-page-title">
          {title}
        </Heading>
        <Text variant="body-sm" color="muted" className="qa-page-subtitle">
          {subtitle}
        </Text>
      </div>
      {action}
    </section>
  );
}
