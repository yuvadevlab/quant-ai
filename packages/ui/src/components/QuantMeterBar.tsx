/**
 * @file packages/ui/src/components/QuantMeterBar.tsx
 * @description Proportional horizontal meter bar for breadth, sectors, OI concentration, and breakdowns.
 */

import { ValueTone } from "@quant-ai/shared-types";

export interface QuantMeterBarProps {
  readonly label: string;
  readonly valueLabel: string;
  readonly percent: number;
  readonly tone?: ValueTone;
}

function getToneClass(tone?: ValueTone): string {
  if (tone === ValueTone.POSITIVE) return " qa-meter-fill-positive";
  if (tone === ValueTone.NEGATIVE) return " qa-meter-fill-negative";
  return "";
}

function getValueToneClass(tone?: ValueTone): string {
  if (tone === ValueTone.POSITIVE) return " qa-value-positive";
  if (tone === ValueTone.NEGATIVE) return " qa-value-negative";
  return "";
}

export function QuantMeterBar({ label, valueLabel, percent, tone }: QuantMeterBarProps) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(percent) ? percent : 0));

  return (
    <div className="qa-meter-row">
      <span className="qa-meter-label">{label}</span>
      <span className="qa-meter-track" aria-hidden="true">
        <span
          className={`qa-meter-fill${getToneClass(tone)}`}
          style={{ width: `${clamped.toFixed(1)}%` }}
        />
      </span>
      <strong className={`qa-meter-value${getValueToneClass(tone)}`}>{valueLabel}</strong>
    </div>
  );
}
