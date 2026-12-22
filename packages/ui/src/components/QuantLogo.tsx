/**
 * @file packages/ui/src/components/QuantLogo.tsx
 * @description Reusable monochrome QuantAI geometric Q + trend pulse SVG brand mark.
 */

export interface QuantLogoProps {
  readonly size?: number;
  readonly className?: string;
}

export function QuantLogo({ size = 28, className }: QuantLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="var(--primary)" />
      <circle cx="15" cy="15" r="7.2" stroke="var(--primary-foreground)" strokeWidth="2.6" />
      <path
        d="M11 16.5l2.7-2.7 2.2 2.1 4.1-4.3"
        stroke="var(--primary-foreground)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.8 19.8L24.5 24.5"
        stroke="var(--primary-foreground)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
