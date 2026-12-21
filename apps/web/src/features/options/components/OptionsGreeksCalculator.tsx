"use client";

/**
 * @file apps/web/src/features/options/components/OptionsGreeksCalculator.tsx
 * @description Interactive Black-76 Greeks and IV solver calling /api/v1/options/greeks.
 */

import { useState, type FormEvent } from "react";
import { DEFAULT_SERVICE_URLS } from "@quant-ai/shared-types";
import { ApiRoute } from "@quant-ai/shared-types";
import {
  QuantButton,
  QuantCard,
  QuantCardGrid,
  QuantField,
  QuantInput,
  QuantSelect,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { useAuth } from "@/providers";

interface GreeksResult {
  readonly iv: number;
  readonly price: number;
  readonly delta: number;
  readonly gamma: number;
  readonly theta: number;
  readonly vega: number;
}

const OPTION_SIDES = {
  CALL: "CE",
  PUT: "PE",
} as const;

type OptionSideValue = (typeof OPTION_SIDES)[keyof typeof OPTION_SIDES];

export function OptionsGreeksCalculator() {
  const copy = UI_COPY.modules.options.calculator;
  const { token } = useAuth();
  const [forward, setForward] = useState("24000");
  const [strike, setStrike] = useState("24000");
  const [daysToExpiry, setDaysToExpiry] = useState("7");
  const [riskFreeRatePct, setRiskFreeRatePct] = useState("6.5");
  const [sigmaPct, setSigmaPct] = useState("14");
  const [marketPrice, setMarketPrice] = useState("");
  const [side, setSide] = useState<OptionSideValue>(OPTION_SIDES.CALL);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GreeksResult | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const parsedForward = Number(forward);
    const parsedStrike = Number(strike);
    const parsedDays = Number(daysToExpiry);
    const parsedRate = Number(riskFreeRatePct) / 100;
    const parsedSigma = sigmaPct.trim() ? Number(sigmaPct) / 100 : undefined;
    const parsedMarketPrice = marketPrice.trim()
      ? Number(marketPrice)
      : undefined;

    if (
      !Number.isFinite(parsedForward) ||
      parsedForward <= 0 ||
      !Number.isFinite(parsedStrike) ||
      parsedStrike <= 0 ||
      !Number.isFinite(parsedDays) ||
      parsedDays <= 0
    ) {
      setError(copy.errorInvalid);
      return;
    }

    if (parsedSigma === undefined && parsedMarketPrice === undefined) {
      setError(copy.errorMissingVol);
      return;
    }

    const apiBase = (
      process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API
    ).replace(/\/+$/, "");

    setLoading(true);
    try {
      const response = await fetch(`${apiBase}${ApiRoute.OPTIONS_GREEKS}`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          forward: parsedForward,
          strike: parsedStrike,
          daysToExpiry: parsedDays,
          riskFreeRate: Number.isFinite(parsedRate) ? parsedRate : 0.065,
          ...(parsedMarketPrice !== undefined
            ? { marketPrice: parsedMarketPrice }
            : { sigma: parsedSigma }),
          side,
        }),
      });

      if (!response.ok) {
        setResult(null);
        setError(`${copy.errorRequest} (HTTP ${response.status})`);
        return;
      }

      const data = (await response.json()) as GreeksResult;
      setResult(data);
    } catch {
      setResult(null);
      setError(copy.errorRequest);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="qa-stack">
      <h2 className="qa-section-title">{copy.heading}</h2>
      <QuantCard>
        <form onSubmit={handleSubmit} className="qa-stack">
          <div className="qa-form-grid">
            <QuantField id="opt-forward" label={copy.forwardLabel}>
              <QuantInput
                id="opt-forward"
                type="number"
                step="any"
                value={forward}
                onChange={(e) => setForward(e.target.value)}
              />
            </QuantField>
            <QuantField id="opt-strike" label={copy.strikeLabel}>
              <QuantInput
                id="opt-strike"
                type="number"
                step="any"
                value={strike}
                onChange={(e) => setStrike(e.target.value)}
              />
            </QuantField>
            <QuantField id="opt-days" label={copy.daysLabel}>
              <QuantInput
                id="opt-days"
                type="number"
                step="any"
                value={daysToExpiry}
                onChange={(e) => setDaysToExpiry(e.target.value)}
              />
            </QuantField>
            <QuantField id="opt-rate" label={copy.rateLabel}>
              <QuantInput
                id="opt-rate"
                type="number"
                step="any"
                value={riskFreeRatePct}
                onChange={(e) => setRiskFreeRatePct(e.target.value)}
              />
            </QuantField>
            <QuantField id="opt-side" label={copy.sideLabel}>
              <QuantSelect
                id="opt-side"
                value={side}
                onValueChange={(value) => setSide(value as OptionSideValue)}
                options={[
                  { value: OPTION_SIDES.CALL, label: copy.sideCall },
                  { value: OPTION_SIDES.PUT, label: copy.sidePut },
                ]}
              />
            </QuantField>
            <QuantField id="opt-sigma" label={copy.sigmaLabel}>
              <QuantInput
                id="opt-sigma"
                type="number"
                step="any"
                value={sigmaPct}
                onChange={(e) => setSigmaPct(e.target.value)}
              />
            </QuantField>
            <QuantField id="opt-market-price" label={copy.marketPriceLabel}>
              <QuantInput
                id="opt-market-price"
                type="number"
                step="any"
                value={marketPrice}
                onChange={(e) => setMarketPrice(e.target.value)}
              />
            </QuantField>
          </div>

          <div className="qa-form-actions">
            <QuantButton type="submit" disabled={loading}>
              {loading ? copy.loadingLabel : copy.submitLabel}
            </QuantButton>
            {error ? (
              <p className="qa-error" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        </form>
      </QuantCard>

      {result ? (
        <section className="qa-stack">
          <h2 className="qa-section-title">{copy.resultsHeading}</h2>
          <QuantCardGrid>
            <QuantCard
              label={copy.metricPrice}
              value={result.price.toFixed(2)}
            />
            <QuantCard
              label={copy.metricIv}
              value={`${(result.iv * 100).toFixed(2)}%`}
            />
            <QuantCard
              label={copy.metricDelta}
              value={result.delta.toFixed(4)}
            />
            <QuantCard
              label={copy.metricGamma}
              value={result.gamma.toFixed(6)}
            />
            <QuantCard
              label={copy.metricTheta}
              value={result.theta.toFixed(4)}
            />
            <QuantCard
              label={copy.metricVega}
              value={result.vega.toFixed(4)}
            />
          </QuantCardGrid>
        </section>
      ) : null}
    </section>
  );
}
