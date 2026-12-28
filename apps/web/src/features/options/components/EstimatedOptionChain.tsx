"use client";

/**
 * @file apps/web/src/features/options/components/EstimatedOptionChain.tsx
 * @description Sensibull-style Calls | Strike | Puts option chain with ITM/ATM/OTM shading and honest blanks for unlicensed exchange fields.
 */

import { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import {
  DataFreshness,
  QuantBadgeVariant,
  TRADINGVIEW_EXTERNAL_CHART,
} from "@quant-ai/shared-types";
import {
  Heading,
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantSelect,
  QuantTable,
  TableCell,
  TableRow,
  Text,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { useLiveStatus } from "@/lib/use-live-status";
import { buildEstimatedOptionChain } from "../estimated-chain.util";
import { OptionChainMobileList } from "./OptionChainMobileList";

const CHAIN_SYMBOLS = [
  { symbol: "NIFTY", label: "NIFTY 50" },
  { symbol: "BANKNIFTY", label: "NIFTY BANK" },
  { symbol: "SENSEX", label: "BSE SENSEX" },
] as const;

export function EstimatedOptionChain() {
  const copy = UI_COPY.modules.options.chain;
  const live = useLiveStatus();
  const [symbol, setSymbol] = useState("NIFTY");
  const [daysStr, setDaysStr] = useState("7");

  const spot = live.indices.find((i) => i.symbol === symbol)?.lastPrice ?? null;
  const vix = live.indices.find((i) => i.symbol === "INDIAVIX")?.lastPrice ?? 14;
  const days = Number(daysStr) || 7;

  const rows = useMemo(
    () =>
      spot !== null
        ? buildEstimatedOptionChain({ symbol, spot, ivPct: vix, daysToExpiry: days })
        : [],
    [symbol, spot, vix, days],
  );
  const atmStrike = rows.find((r) => r.isAtm)?.strike ?? null;

  const tvSlug =
    TRADINGVIEW_EXTERNAL_CHART.optionsChainSlugs[symbol] ??
    TRADINGVIEW_EXTERNAL_CHART.optionsChainSlugs.NIFTY;
  const tvChainUrl = `${TRADINGVIEW_EXTERNAL_CHART.optionsChainBaseUrl}${tvSlug}/options-chain/`;

  return (
    <section className="qa-stack">
      <div className="qa-account-head">
        <div className="qa-row-actions">
          <Heading as="h2" className="qa-section-title">
            {copy.heading}
          </Heading>
          <QuantBadge variant={QuantBadgeVariant.ACCENT}>
            {UI_COPY.freshness[DataFreshness.ESTIMATED]}
          </QuantBadge>
        </div>
        <div className="qa-row-actions">
          {CHAIN_SYMBOLS.map((item) => (
            <QuantButton
              key={item.symbol}
              size="sm"
              variant={symbol === item.symbol ? "default" : "outline"}
              onClick={() => setSymbol(item.symbol)}
            >
              {item.label}
            </QuantButton>
          ))}
          <div className="qa-chart-interval-select">
            <QuantSelect
              value={daysStr}
              onValueChange={setDaysStr}
              options={copy.expiries.map((e) => ({ value: e.key, label: e.label }))}
            />
          </div>
          <QuantButton size="sm" variant="outline" asChild>
            <a href={tvChainUrl} target="_blank" rel="noopener noreferrer">
              <span>{copy.externalLinkLabel}</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </QuantButton>
        </div>
      </div>

      <QuantCard>
        <div className="qa-chart-meta">
          <div className="qa-row-actions">
            <span>
              {copy.spotLabel}:{" "}
              <Text as="strong">
                {spot !== null
                  ? spot.toLocaleString("en-IN", { maximumFractionDigits: 2 })
                  : copy.unavailableMetric}
              </Text>
            </span>
            <span>
              {copy.ivLabel}: <Text as="strong">{vix.toFixed(2)}%</Text>
            </span>
            <span>
              {copy.atmLabel}: <Text as="strong">{atmStrike ?? copy.unavailableMetric}</Text>
            </span>
            <span>
              {copy.pcrLabel}: <Text as="strong">{copy.unavailableMetric}</Text>
            </span>
            <span>
              {copy.maxPainLabel}: <Text as="strong">{copy.unavailableMetric}</Text>
            </span>
            <span>
              {copy.sourceLabel}: <Text as="strong">{copy.sourceValue}</Text>
            </span>
          </div>
          <div className="qa-oc-legend" aria-label="Option moneyness legend">
            <span>
              <span className="qa-oc-swatch qa-oc-swatch-itm" aria-hidden="true" />
              {copy.itmLabel}
            </span>
            <span>
              <span className="qa-oc-swatch qa-oc-swatch-atm" aria-hidden="true" />
              {copy.atmLabel}
            </span>
            <span>
              <span className="qa-oc-swatch qa-oc-swatch-otm" aria-hidden="true" />
              {copy.otmLabel}
            </span>
          </div>
        </div>
        <Text variant="body-sm" color="muted">
          {copy.disclaimer}
        </Text>

        {rows.length > 0 ? (
          <>
            <div className="qa-oc-desktop-table">
              <QuantTable headers={copy.headers}>
                {rows.map((row) => {
                  const isCeItm = atmStrike !== null && row.strike < atmStrike;
                  const isPeItm = atmStrike !== null && row.strike > atmStrike;
                  const ceClass = row.isAtm ? "qa-oc-atm-cell" : isCeItm ? "qa-oc-itm" : undefined;
                  const peClass = row.isAtm ? "qa-oc-atm-cell" : isPeItm ? "qa-oc-itm" : undefined;
                  return (
                    <TableRow key={row.strike}>
                      <TableCell className={ceClass}>{row.call.gamma.toFixed(4)}</TableCell>
                      <TableCell className={ceClass}>{row.call.vega.toFixed(2)}</TableCell>
                      <TableCell className={`${ceClass ?? ""} qa-value-negative`}>
                        {row.call.theta.toFixed(2)}
                      </TableCell>
                      <TableCell className={ceClass}>{row.call.delta.toFixed(2)}</TableCell>
                      <TableCell className={ceClass}>{row.call.iv.toFixed(1)}%</TableCell>
                      <TableCell className={ceClass}>{copy.unavailableMetric}</TableCell>
                      <TableCell className={ceClass}>{copy.unavailableMetric}</TableCell>
                      <TableCell className={ceClass}>{copy.unavailableMetric}</TableCell>
                      <TableCell className={`${ceClass ?? ""} qa-value-positive`}>
                        ₹{row.call.price.toFixed(2)}
                      </TableCell>
                      <TableCell className={row.isAtm ? "qa-oc-atm-cell" : "qa-oc-strike-cell"}>
                        <Text as="strong">{row.strike}</Text>{" "}
                        {row.isAtm ? (
                          <QuantBadge variant={QuantBadgeVariant.ACCENT}>
                            {copy.atmLabel}
                          </QuantBadge>
                        ) : null}
                      </TableCell>
                      <TableCell className={`${peClass ?? ""} qa-value-positive`}>
                        ₹{row.put.price.toFixed(2)}
                      </TableCell>
                      <TableCell className={peClass}>{copy.unavailableMetric}</TableCell>
                      <TableCell className={peClass}>{copy.unavailableMetric}</TableCell>
                      <TableCell className={peClass}>{copy.unavailableMetric}</TableCell>
                      <TableCell className={peClass}>{row.put.iv.toFixed(1)}%</TableCell>
                      <TableCell className={peClass}>{row.put.delta.toFixed(2)}</TableCell>
                      <TableCell className={`${peClass ?? ""} qa-value-negative`}>
                        {row.put.theta.toFixed(2)}
                      </TableCell>
                      <TableCell className={peClass}>{row.put.vega.toFixed(2)}</TableCell>
                      <TableCell className={peClass}>{row.put.gamma.toFixed(4)}</TableCell>
                    </TableRow>
                  );
                })}
              </QuantTable>
            </div>
            <OptionChainMobileList
              rows={rows}
              atmLabel={copy.atmLabel}
              callLabel="CALL"
              putLabel="PUT"
            />
          </>
        ) : (
          <Text variant="body-sm" color="muted">
            {copy.unavailableSpot}
          </Text>
        )}
      </QuantCard>
    </section>
  );
}
