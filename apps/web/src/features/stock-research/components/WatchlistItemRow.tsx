/**
 * @file apps/web/src/features/stock-research/components/WatchlistItemRow.tsx
 * @description Shared-UI row for selecting or removing a saved research symbol.
 */

import { Trash2 } from "lucide-react";
import type { WatchlistItemDto } from "@quant-ai/shared-types";
import { QuantButton } from "@quant-ai/ui";

/** Props for the selectable watchlist row and its remove action. */
export interface WatchlistItemRowProps {
  item: WatchlistItemDto;
  selected: boolean;
  removeLabel: string;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
}

/** Renders a shared-UI watchlist row with explicit select and remove actions. */
export function WatchlistItemRow({
  item,
  selected,
  removeLabel,
  onSelect,
  onRemove,
}: WatchlistItemRowProps) {
  return (
    <article
      className={selected ? "qa-watchlist-item qa-watchlist-item-selected" : "qa-watchlist-item"}
    >
      <QuantButton
        className="qa-watchlist-select"
        type="button"
        onClick={() => onSelect(item.id)}
        aria-pressed={selected}
        variant="ghost"
      >
        <span className="qa-watchlist-symbol">{item.symbol}</span>
        <span className="qa-watchlist-company">{item.company}</span>
      </QuantButton>
      <QuantButton
        size="icon"
        variant="ghost"
        aria-label={`${removeLabel} ${item.symbol}`}
        onClick={() => onRemove(item.id)}
      >
        <Trash2 size={14} aria-hidden="true" />
      </QuantButton>
    </article>
  );
}
