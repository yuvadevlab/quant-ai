"use client";

/**
 * @file packages/ui/src/components/QuantSegmentedTabs.tsx
 * @description Accessible segmented pill switcher for chart ranges, timeframes, and filters.
 */

export interface QuantSegmentedOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export interface QuantSegmentedTabsProps<T extends string> {
  readonly options: readonly QuantSegmentedOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly ariaLabel: string;
}

export function QuantSegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: QuantSegmentedTabsProps<T>) {
  return (
    <div className="qa-segmented-tabs" role="group" aria-label={ariaLabel}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            className={active ? "qa-segmented-tab qa-segmented-tab-active" : "qa-segmented-tab"}
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
