/**
 * @file packages/ui/src/components/QuantFilterChips.tsx
 * @description Horizontal scrollable row of pill filter chips matching FinAI's transaction toolbar.
 */

import type { HTMLAttributes } from "react";
import { cn } from "@yuva-devlab/ui";

export interface QuantFilterChipsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  options: readonly string[];
  selected: string;
  onChange: (value: string) => void;
}

export function QuantFilterChips({
  options,
  selected,
  onChange,
  className,
  ...props
}: QuantFilterChipsProps) {
  return (
    <div className={cn("qa-filter-chips", className)} {...props}>
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={cn("qa-filter-chip", selected === opt && "qa-filter-chip--active")}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
