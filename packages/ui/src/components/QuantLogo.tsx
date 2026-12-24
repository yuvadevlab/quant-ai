/**
 * @file packages/ui/src/components/QuantLogo.tsx
 * @description QuantAI brand mark matching the soft-emerald rounded Activity pulse icon.
 */

export interface QuantLogoProps {
  readonly size?: number;
  readonly className?: string;
}

export function QuantLogo({ size = 34, className }: QuantLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 34 34"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="0.5"
        y="0.5"
        width="33"
        height="33"
        rx="10.5"
        fill="var(--accent)"
        stroke="var(--primary)"
        strokeOpacity="0.26"
      />
      <path
        d="M25.5 17h-2.1a1.7 1.7 0 0 0-1.6 1.2l-2 6a.25.25 0 0 1-.48 0l-3.64-14.4a.25.25 0 0 0-.48 0l-2 6a1.7 1.7 0 0 1-1.6 1.2H8.5"
        stroke="var(--primary)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
