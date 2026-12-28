/**
 * @file apps/web/src/features/options/components/OptionChainMobileList.tsx
 * @description Stacked mobile card representation of the option chain for narrow viewports (<= 640px).
 */

import { QuantBadgeVariant } from "@quant-ai/shared-types";
import { QuantBadge, Text } from "@quant-ai/ui";
import type { EstimatedChainRow } from "../estimated-chain.util";

export interface OptionChainMobileListProps {
  readonly rows: readonly EstimatedChainRow[];
  readonly atmLabel: string;
  readonly callLabel: string;
  readonly putLabel: string;
}

export function OptionChainMobileList({
  rows,
  atmLabel,
  callLabel,
  putLabel,
}: OptionChainMobileListProps) {
  return (
    <div className="qa-oc-mobile-list">
      {rows.map((row) => (
        <div
          key={row.strike}
          className={row.isAtm ? "qa-oc-mobile-card qa-oc-mobile-card-atm" : "qa-oc-mobile-card"}
        >
          <div className="qa-oc-mobile-side">
            <Text as="small">{callLabel}</Text>
            <Text as="strong" className="qa-value-positive">
              ₹{row.call.price.toFixed(2)}
            </Text>
            <Text as="small">
              Δ {row.call.delta.toFixed(2)} · IV {row.call.iv.toFixed(1)}%
            </Text>
          </div>
          <div className="qa-oc-mobile-strike">
            {row.strike}
            {row.isAtm ? (
              <QuantBadge variant={QuantBadgeVariant.ACCENT}>{atmLabel}</QuantBadge>
            ) : null}
          </div>
          <div className="qa-oc-mobile-side qa-oc-mobile-side-put">
            <Text as="small">{putLabel}</Text>
            <Text as="strong" className="qa-value-positive">
              ₹{row.put.price.toFixed(2)}
            </Text>
            <Text as="small">
              Δ {row.put.delta.toFixed(2)} · IV {row.put.iv.toFixed(1)}%
            </Text>
          </div>
        </div>
      ))}
    </div>
  );
}
