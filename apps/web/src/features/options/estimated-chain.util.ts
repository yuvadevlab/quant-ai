/**
 * @file apps/web/src/features/options/estimated-chain.util.ts
 * @description Pure Black-76 option-chain generator computing theoretical Calls/Puts prices and Greeks around ATM.
 */

export interface OptionGreeksRow {
  readonly price: number;
  readonly bid: number | null;
  readonly ask: number | null;
  readonly volume: number | null;
  readonly oi: number | null;
  readonly oiChange: number | null;
  readonly iv: number;
  readonly delta: number;
  readonly gamma: number;
  readonly theta: number;
  readonly vega: number;
}

export interface EstimatedChainRow {
  readonly strike: number;
  readonly isAtm: boolean;
  readonly call: OptionGreeksRow;
  readonly put: OptionGreeksRow;
}

const STRIKE_STEPS: Readonly<Record<string, number>> = {
  NIFTY: 50,
  BANKNIFTY: 100,
  FINNIFTY: 50,
  SENSEX: 100,
};

function normPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

function normCdf(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989422804014327 * Math.exp((-x * x) / 2);
  const p =
    d *
    t *
    (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + 1.330274429 * t))));
  return x >= 0 ? 1 - p : p;
}

function black76Greeks(
  forward: number,
  strike: number,
  daysToExpiry: number,
  rate: number,
  sigma: number,
  isCall: boolean,
): OptionGreeksRow {
  const t = Math.max(daysToExpiry / 365, 1 / 365);
  const vol = Math.max(sigma, 0.01);
  const sqrtT = Math.sqrt(t);
  const df = Math.exp(-rate * t);
  const d1 = (Math.log(forward / strike) + 0.5 * vol * vol * t) / (vol * sqrtT);
  const d2 = d1 - vol * sqrtT;
  const nd1 = normCdf(d1);
  const nd2 = normCdf(d2);
  const pdf = normPdf(d1);

  const price = isCall
    ? df * (forward * nd1 - strike * nd2)
    : df * (strike * (1 - nd2) - forward * (1 - nd1));
  const delta = isCall ? df * nd1 : -df * (1 - nd1);
  const gamma = (df * pdf) / (forward * vol * sqrtT);
  const vega = (df * forward * pdf * sqrtT) / 100;
  const theta = (-(df * forward * pdf * vol) / (2 * sqrtT) + rate * price) / 365;

  return {
    price: Number(Math.max(0, price).toFixed(2)),
    bid: null,
    ask: null,
    volume: null,
    oi: null,
    oiChange: null,
    iv: Number((vol * 100).toFixed(2)),
    delta: Number(delta.toFixed(3)),
    gamma: Number(gamma.toFixed(5)),
    theta: Number(theta.toFixed(2)),
    vega: Number(vega.toFixed(2)),
  };
}

export function buildEstimatedOptionChain(params: {
  readonly symbol: string;
  readonly spot: number;
  readonly ivPct: number;
  readonly daysToExpiry: number;
  readonly riskFreeRate?: number;
  readonly halfStrikes?: number;
}): readonly EstimatedChainRow[] {
  const { symbol, spot, ivPct, daysToExpiry, riskFreeRate = 0.065, halfStrikes = 5 } = params;
  if (!Number.isFinite(spot) || spot <= 0) return [];

  const step = STRIKE_STEPS[symbol] ?? 50;
  const atmStrike = Math.round(spot / step) * step;
  const sigma = Math.max(ivPct, 5) / 100;
  const rows: EstimatedChainRow[] = [];

  for (let i = -halfStrikes; i <= halfStrikes; i += 1) {
    const strike = atmStrike + i * step;
    if (strike <= 0) continue;
    rows.push({
      strike,
      isAtm: strike === atmStrike,
      call: black76Greeks(spot, strike, daysToExpiry, riskFreeRate, sigma, true),
      put: black76Greeks(spot, strike, daysToExpiry, riskFreeRate, sigma, false),
    });
  }
  return rows;
}
