"use client";

/**
 * @file apps/web/src/features/predictions/components/PredictionsToolbar.tsx
 * @description Filter toolbar matching FinAI's transactions toolbar: search with inline clear, index selector, and filter chips.
 */

import { Search, X } from "lucide-react";
import { PredictionStatus } from "@quant-ai/shared-types";
import {
  Input,
  QuantButton,
  QuantFilterChips,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

import { PREDICTION_STATUS_LABEL } from "../format-status";

const FILTER_ALL = "All";
const INDEX_OPTIONS = ["NIFTY", "BANKNIFTY", "FINNIFTY", "SENSEX"] as const;
const STATUS_FILTER_OPTIONS = [
  { value: FILTER_ALL, label: FILTER_ALL },
  { value: PredictionStatus.PUBLISHED, label: PREDICTION_STATUS_LABEL[PredictionStatus.PUBLISHED] },
  { value: PredictionStatus.TRIGGERED, label: PREDICTION_STATUS_LABEL[PredictionStatus.TRIGGERED] },
  {
    value: PredictionStatus.TARGET_HIT,
    label: PREDICTION_STATUS_LABEL[PredictionStatus.TARGET_HIT],
  },
  { value: PredictionStatus.STOP_HIT, label: PREDICTION_STATUS_LABEL[PredictionStatus.STOP_HIT] },
] as const;
const STATUS_CHIP_LABELS = STATUS_FILTER_OPTIONS.map((opt) => opt.label);
const LABEL_TO_STATUS = new Map<string, string>(
  STATUS_FILTER_OPTIONS.map((opt) => [opt.label, opt.value]),
);
const STATUS_TO_LABEL = new Map<string, string>(
  STATUS_FILTER_OPTIONS.map((opt) => [opt.value, opt.label]),
);

export interface PredictionsToolbarProps {
  readonly search: string;
  readonly onSearchChange: (value: string) => void;
  readonly indexFilter: string;
  readonly onIndexFilterChange: (value: string) => void;
  readonly statusFilter: string;
  readonly onStatusFilterChange: (value: string) => void;
}

export function PredictionsToolbar({
  search,
  onSearchChange,
  indexFilter,
  onIndexFilterChange,
  statusFilter,
  onStatusFilterChange,
}: PredictionsToolbarProps) {
  const copy = UI_COPY.predictions.toolbar;
  return (
    <div className="qa-ledger-toolbar">
      <div className="qa-toolbar-search-wrap">
        <Input
          type="search"
          name="prediction-search"
          autoComplete="off"
          startIcon={<Search className="qa-toolbar-search-icon" aria-hidden="true" />}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={copy.searchPlaceholder}
          className="qa-toolbar-search-input"
          aria-label={copy.searchLabel}
        />
        {search ? (
          <QuantButton
            type="button"
            onClick={() => onSearchChange("")}
            className="qa-toolbar-search-clear"
            aria-label={copy.clearSearch}
            variant="ghost"
            size="icon"
          >
            <X className="qa-toolbar-clear-icon" aria-hidden="true" />
          </QuantButton>
        ) : null}
      </div>

      <div className="qa-toolbar-actions">
        <Select value={indexFilter} onValueChange={onIndexFilterChange}>
          <SelectTrigger className="qa-toolbar-index-select" aria-label={copy.filterByIndex}>
            <SelectValue placeholder={copy.allIndices} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={FILTER_ALL}>{copy.allIndices}</SelectItem>
            {INDEX_OPTIONS.map((idx) => (
              <SelectItem key={idx} value={idx}>
                {idx}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="qa-toolbar-chips-wrap">
        <QuantFilterChips
          options={STATUS_CHIP_LABELS}
          selected={STATUS_TO_LABEL.get(statusFilter) ?? FILTER_ALL}
          onChange={(label) => onStatusFilterChange(LABEL_TO_STATUS.get(label) ?? FILTER_ALL)}
        />
      </div>
    </div>
  );
}
