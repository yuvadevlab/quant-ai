/**
 * @file packages/shared-types/src/enums.ts
 * @description Canonical domain enums for QuantAI. Zero raw string literal unions.
 */

/** Indian equity market session states (IST). */
export enum MarketSession {
  PRE_OPEN = "PRE_OPEN",
  OPEN = "OPEN",
  POST_CLOSE = "POST_CLOSE",
  CLOSED = "CLOSED",
  HOLIDAY = "HOLIDAY",
}

/** Explicit data-freshness contract returned with every market or intelligence payload. */
export enum DataFreshness {
  LIVE = "LIVE",
  DELAYED = "DELAYED",
  HISTORICAL = "HISTORICAL",
  STALE = "STALE",
  ESTIMATED = "ESTIMATED",
  UNAVAILABLE = "UNAVAILABLE",
}

/** Research / call direction terminology. */
export enum TradeDirection {
  LONG = "LONG",
  SHORT = "SHORT",
  NEUTRAL = "NEUTRAL",
}

/** Trading call and opportunity horizons. */
export enum CallHorizon {
  INTRADAY = "INTRADAY",
  SWING = "SWING",
  POSITIONAL = "POSITIONAL",
  LONG_TERM = "LONG_TERM",
}

/** Immutable prediction lifecycle status. */
export enum PredictionStatus {
  PUBLISHED = "PUBLISHED",
  TRIGGERED = "TRIGGERED",
  TARGET_HIT = "TARGET_HIT",
  STOP_HIT = "STOP_HIT",
  EXPIRED = "EXPIRED",
  INVALIDATED = "INVALIDATED",
}

/** Append-only prediction ledger event types. */
export enum PredictionEventType {
  PUBLISHED = "PUBLISHED",
  TRIGGERED = "TRIGGERED",
  TARGET_HIT = "TARGET_HIT",
  STOP_HIT = "STOP_HIT",
  EXPIRED = "EXPIRED",
  INVALIDATED = "INVALIDATED",
  NOTE_ADDED = "NOTE_ADDED",
}

/** Market structure break types. */
export enum StructureEventType {
  BOS = "BOS",
  CHOCH = "CHOCH",
  ORDER_BLOCK = "ORDER_BLOCK",
  FVG = "FVG",
  LIQUIDITY_SWEEP = "LIQUIDITY_SWEEP",
}

/** Option open-interest buildup classification. */
export enum OptionBuildupType {
  LONG_BUILDUP = "LONG_BUILDUP",
  SHORT_BUILDUP = "SHORT_BUILDUP",
  SHORT_COVERING = "SHORT_COVERING",
  LONG_UNWINDING = "LONG_UNWINDING",
  NEUTRAL = "NEUTRAL",
}

/** Versioned configuration namespaces managed in the Configuration Console. */
export enum ConfigNamespace {
  INTELLIGENCE_SOURCES = "INTELLIGENCE_SOURCES",
  REFRESH_AND_FRESHNESS = "REFRESH_AND_FRESHNESS",
  INDICATOR_PERIODS = "INDICATOR_PERIODS",
  STRATEGY_PARAMETERS = "STRATEGY_PARAMETERS",
  OPTIONS_THRESHOLDS = "OPTIONS_THRESHOLDS",
  RISK_AND_COSTS = "RISK_AND_COSTS",
  NEWS_SOURCES = "NEWS_SOURCES",
  AI_PROFILE_REFS = "AI_PROFILE_REFS",
  SCHEDULES = "SCHEDULES",
}

/** Lifecycle status of a versioned configuration snapshot. */
export enum ConfigStatus {
  DRAFT = "DRAFT",
  ACTIVE = "ACTIVE",
  SUPERSEDED = "SUPERSEDED",
  ROLLED_BACK = "ROLLED_BACK",
}

/** Strategy validation gate states. */
export enum StrategyValidationStatus {
  EXPERIMENTAL = "EXPERIMENTAL",
  BACKTESTED = "BACKTESTED",
  WALK_FORWARD_VERIFIED = "WALK_FORWARD_VERIFIED",
  VALIDATED = "VALIDATED",
  ARCHIVED = "ARCHIVED",
}

/** News intelligence categories. */
export enum NewsCategory {
  RESULTS = "RESULTS",
  ORDERS = "ORDERS",
  REGULATORY = "REGULATORY",
  SECTOR = "SECTOR",
  MACRO = "MACRO",
  CORPORATE_ACTION = "CORPORATE_ACTION",
  GENERAL = "GENERAL",
}

/** Intrabar target vs stop ambiguity resolution rule for backtesting. */
export enum IntrabarFillPolicy {
  STOP_FIRST = "STOP_FIRST",
  OHLC_PATH = "OHLC_PATH",
}

/** Backtest universe bias marker. */
export enum UniverseMode {
  CURRENT_UNIVERSE_BIASED = "CURRENT_UNIVERSE_BIASED",
  POINT_IN_TIME = "POINT_IN_TIME",
}

/** Classification of public crawlable market intelligence sources. */
export enum SourceType {
  RSS_FEED = "RSS_FEED",
  CORPORATE_ANNOUNCEMENT = "CORPORATE_ANNOUNCEMENT",
  REGULATORY_CIRCULAR = "REGULATORY_CIRCULAR",
  PUBLIC_RESEARCH = "PUBLIC_RESEARCH",
  HISTORICAL_DATASET = "HISTORICAL_DATASET",
}

/** Explicit crawling permission posture for each configured source. */
export enum SourcePermission {
  ALLOWED = "ALLOWED",
  REVIEW_REQUIRED = "REVIEW_REQUIRED",
  RESTRICTED = "RESTRICTED",
}

/** Reliability ranking assigned to an intelligence source. */
export enum ReliabilityTier {
  OFFICIAL = "OFFICIAL",
  TIER_1_MEDIA = "TIER_1_MEDIA",
  RESEARCH = "RESEARCH",
  COMMUNITY = "COMMUNITY",
}

/** Lifecycle status of an asynchronous crawl/ingestion job. */
export enum CrawlJobStatus {
  QUEUED = "QUEUED",
  RUNNING = "RUNNING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
  CANCELLED = "CANCELLED",
}

/** Pipeline stages executed per discovered item during ingestion. */
export enum CrawlStage {
  DISCOVERED = "DISCOVERED",
  FETCHING = "FETCHING",
  EXTRACTING = "EXTRACTING",
  VALIDATING = "VALIDATING",
  DEDUPLICATING = "DEDUPLICATING",
  CORRELATING = "CORRELATING",
  INDEXED = "INDEXED",
  SKIPPED = "SKIPPED",
  FAILED = "FAILED",
}

/** Server-Sent Event (SSE) names pushed to connected web clients. */
export enum RealtimeEventType {
  CRAWL_STARTED = "crawl.started",
  CRAWL_PROGRESS = "crawl.progress",
  CRAWL_COMPLETED = "crawl.completed",
  PREDICTIONS_UPDATED = "predictions.updated",
}

/** Visual tone variants for pill status badges. */
export enum QuantBadgeVariant {
  DEFAULT = "default",
  ACCENT = "accent",
}

/** User display currency preference. */
export enum CurrencyCode {
  INR = "INR",
  USD = "USD",
}

/** User appearance theme preference. */
export enum ThemePreference {
  LIGHT = "LIGHT",
  DARK = "DARK",
}

/** User default market instrument / focus preference. */
export enum InstrumentFocus {
  EQUITY = "EQUITY",
  FUTURES = "FUTURES",
  OPTIONS_CHAIN = "OPTIONS_CHAIN",
}
