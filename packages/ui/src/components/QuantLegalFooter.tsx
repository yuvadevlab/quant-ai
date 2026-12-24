/**
 * @file packages/ui/src/components/QuantLegalFooter.tsx
 * @description Shared QuantAI disclosure footer with DevLab legal attribution.
 */

import { LegalFooter, Text } from "@yuva-devlab/ui";

/** Props for the shared QuantAI compliance disclosure and attribution footer. */
export interface QuantLegalFooterProps {
  appName: string;
  disclaimer: string;
  className?: string;
}

/** Renders the QuantAI disclosure beside the shared DevLab copyright attribution. */
export function QuantLegalFooter({ appName, disclaimer, className }: QuantLegalFooterProps) {
  return (
    <footer className={className ? `qa-footer ${className}` : "qa-footer"}>
      <Text variant="body-sm" color="muted" className="qa-footer-disclaimer">
        {disclaimer}
      </Text>
      <LegalFooter
        appName={appName}
        variant="sidebar"
        showLinks={false}
        className="qa-footer-copyright"
      />
    </footer>
  );
}
