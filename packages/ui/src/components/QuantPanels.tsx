/**
 * @file packages/ui/src/components/QuantPanels.tsx
 * @description Empty-state and code-block panels wrapping @yuva-devlab/ui Card and CodeBlock.
 */

import type { ReactNode } from "react";
import { Card, CodeBlock, Heading, Text } from "@yuva-devlab/ui";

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
    <Card className="qa-empty">
      <div className="qa-empty-copy">
        <Heading as="h2" size="h4" className="qa-empty-title">
          {title}
        </Heading>
        <Text variant="body-sm" color="muted" className="qa-empty-desc">
          {description}
        </Text>
      </div>
      {action}
    </Card>
  );
}

export interface QuantCodeBlockProps {
  content: string;
  language?: string;
  filename?: string;
  copyable?: boolean;
}

export function QuantCodeBlock({
  content,
  language = "json",
  filename,
  copyable = true,
}: QuantCodeBlockProps) {
  return (
    <CodeBlock
      code={content}
      language={language}
      filename={filename}
      copyable={copyable}
    />
  );
}
