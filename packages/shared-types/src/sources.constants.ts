/**
 * @file packages/shared-types/src/sources.constants.ts
 * @description Canonical public crawlable intelligence sources, benchmark indices, and symbol correlation rules.
 */

import { ReliabilityTier, SourcePermission, SourceType } from "./enums";

/** Static definition of a pre-approved public market intelligence source. */
export interface PublicSourceDefinition {
  readonly id: string;
  readonly name: string;
  readonly url: string;
  readonly type: SourceType;
  readonly permission: SourcePermission;
  readonly reliability: ReliabilityTier;
  readonly refreshMinutes: number;
  readonly enabled: boolean;
  readonly notes: string;
}

/** Default permitted public Indian financial sources (respects robots.txt & HTTPS-only). */
export const DEFAULT_INTELLIGENCE_SOURCES: readonly PublicSourceDefinition[] = [
  {
    id: "et-markets-rss",
    name: "Economic Times Markets",
    url: "https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms",
    type: SourceType.RSS_FEED,
    permission: SourcePermission.ALLOWED,
    reliability: ReliabilityTier.TIER_1_MEDIA,
    refreshMinutes: 15,
    enabled: true,
    notes: "Public RSS headlines covering Indian equities, indices, and macro moves.",
  },
  {
    id: "livemint-markets-rss",
    name: "LiveMint Markets",
    url: "https://www.livemint.com/rss/markets",
    type: SourceType.RSS_FEED,
    permission: SourcePermission.ALLOWED,
    reliability: ReliabilityTier.TIER_1_MEDIA,
    refreshMinutes: 15,
    enabled: true,
    notes: "Public RSS feed for market commentary, earnings, and sector developments.",
  },
  {
    id: "rbi-press-releases-rss",
    name: "RBI Press Releases",
    url: "https://www.rbi.org.in/pressreleases_rss.xml",
    type: SourceType.REGULATORY_CIRCULAR,
    permission: SourcePermission.ALLOWED,
    reliability: ReliabilityTier.OFFICIAL,
    refreshMinutes: 60,
    enabled: true,
    notes: "Official Reserve Bank of India policy and regulatory announcements.",
  },
  {
    id: "sebi-press-releases-rss",
    name: "SEBI Press Releases",
    url: "https://www.sebi.gov.in/sebirss.xml",
    type: SourceType.REGULATORY_CIRCULAR,
    permission: SourcePermission.ALLOWED,
    reliability: ReliabilityTier.OFFICIAL,
    refreshMinutes: 60,
    enabled: true,
    notes: "Official Securities and Exchange Board of India circulars and press updates.",
  },
] as const;

/** Canonical crawl engine safety limits. */
export const CRAWL_DEFAULTS = {
  USER_AGENT: "QuantAI-ResearchBot/2.0 (+personal-research; respects-robots)",
  MAX_ITEMS_PER_SOURCE: 25,
  MAX_FEED_BYTES: 2 * 1024 * 1024,
  CACHE_TTL_MS: 5 * 60_000,
  ROBOTS_CACHE_TTL_MS: 60 * 60_000,
  MIN_DOMAIN_INTERVAL_MS: 1_500,
  MAX_REDIRECTS: 3,
} as const;

/** Canonical benchmark indices displayed on Market Overview. */
export const CORE_INDICES = [
  { symbol: "NIFTY", name: "NIFTY 50" },
  { symbol: "BANKNIFTY", name: "NIFTY BANK" },
  { symbol: "SENSEX", name: "BSE SENSEX" },
  { symbol: "INDIAVIX", name: "INDIA VIX" },
] as const;

/** Keyword-to-symbol/sector rules for deterministic entity correlation. */
export const SYMBOL_CORRELATION_RULES: readonly {
  readonly symbol: string;
  readonly sector: string;
  readonly keywords: readonly string[];
}[] = [
  { symbol: "NIFTY", sector: "INDEX", keywords: ["nifty 50", "nifty50", "nifty"] },
  { symbol: "BANKNIFTY", sector: "BANKING", keywords: ["bank nifty", "banknifty", "nifty bank"] },
  { symbol: "SENSEX", sector: "INDEX", keywords: ["sensex", "bse sensex"] },
  { symbol: "INDIAVIX", sector: "VOLATILITY", keywords: ["india vix", "vix"] },
  { symbol: "RELIANCE", sector: "ENERGY", keywords: ["reliance", "ril", "jio"] },
  { symbol: "TCS", sector: "IT", keywords: ["tcs", "tata consultancy"] },
  { symbol: "INFY", sector: "IT", keywords: ["infosys", "infy"] },
  { symbol: "HDFCBANK", sector: "BANKING", keywords: ["hdfc bank", "hdfcbank"] },
  { symbol: "ICICIBANK", sector: "BANKING", keywords: ["icici bank", "icicibank"] },
  { symbol: "SBIN", sector: "BANKING", keywords: ["sbi", "state bank of india"] },
  { symbol: "ITC", sector: "FMCG", keywords: ["itc ltd", "itc "] },
  { symbol: "BHARTIARTL", sector: "TELECOM", keywords: ["bharti airtel", "airtel"] },
] as const;
