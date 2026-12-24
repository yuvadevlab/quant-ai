# Market Intelligence, News & Stock Research

Covers `/dashboard`, `/market-intelligence`, `/trading-calls`, `/news-intelligence`, and `/stock-research`.

## User perspective

### Dashboard and Market Intelligence

1. The user opens `/dashboard` or `/market-intelligence`.
2. The top bar reports the IST session and a freshness/status badge.
3. Index cards and the chart show available benchmark context; the chart range and interval can be changed.
4. The dashboard also shows active calls and a performance summary. The market page shows volatility regime when VIX is available and an empty state for breadth because no breadth API is currently wired.
5. If a quote provider is unreachable, the page must present the unavailable/stale state rather than inventing a value.

### Trading Calls

1. `/trading-calls` lists only `PUBLISHED` and `TRIGGERED` predictions.
2. The user filters All, Intraday, or Swing and selects a row.
3. The row opens its prediction detail at `/prediction-tracker/:id`.
4. `predictions.updated` events cause the list to reload.

### News Intelligence

1. `/news-intelligence` loads the indexed feed and freshness timestamp.
2. The user selects All, Market, Macro, or Stocks; categorization uses extracted symbols first, then sectors, then macro.
3. **Refresh** reloads the current feed. It does not itself queue a crawl.
4. If no articles match, the page distinguishes an empty feed from an empty filter. A crawler completion event triggers a reload.

### Stock Research

1. `/stock-research` loads the current user's watchlist.
2. The user adds a symbol and company name, searches the list, selects an item, or removes it.
3. Duplicate symbols produce a conflict message.
4. The current API returns `null` for price/change/signal/coverage and `UNAVAILABLE` freshness; this is a watchlist, not an active quote feed.

## Technical perspective

### Market data

- **UI:** `OverviewPage`, `MarketIntelligencePage`, `IndexChartCard`, `OverviewBreadthCard`, and `useLiveStatus`.
- **Polling:** `useLiveStatus` checks API health, market overview, assistant configuration, and news every 30 seconds.
- **API:** `GET /api/v1/market/overview`, `/market/status`, `/market/indices`, `/market/providers`, `/market/history`, and `/freshness/sources`.
- **Provider boundary:** `MarketService` → `MarketRepository` → `MarketDataEngine` → delayed Yahoo adapter. Index history is requested from quant-engine `/market/index-history`.
- **Provider health:** `/market/providers` exposes freshness, circuit state, latency, and recent provider errors.

### News and public-source crawl

- **UI:** `NewsIntelligencePage` reads `GET /api/v1/news`; `SourcesPanel` under `/config` reads sources/jobs and can submit a crawl.
- **API:** `GET /news`, `GET/POST /sources`, `PATCH /sources/:id`, `POST /sources/crawl`, `GET /sources/jobs`, `GET /sources/jobs/:id`, and `GET /freshness/sources`.
- **Crawl lifecycle:** `SourcesService` queues a job, checks source permission and URL safety, observes robots.txt, blocks redirects, parses RSS/Atom, deduplicates by content hash, records items/job state in `SourcesRepository`'s in-memory maps, and emits `crawl.started`, `crawl.progress`, and `crawl.completed` over `/api/v1/events/stream`.
- **Durability:** Source definitions, health, indexed stories, and crawl jobs are process-local in memory, not PostgreSQL-backed. An API restart clears them; this is a current implementation limitation.
- **Feed refresh:** `NewsRepository.findLatest()` requests an initial crawl only when there are no indexed items; the news page's Refresh action simply reloads `/news`.
- **Freshness caveat:** `getNewsSnapshot()` currently reports `LIVE` whenever stored items exist, and `checkedAt` is the response assembly time. It does not calculate the age of the latest crawl/item; this label is not proof that every story was freshly fetched.

### Watchlist

- **UI:** `StockResearchPage`, `WatchlistItemRow`, and `ResearchCoverageCard`.
- **API:** `GET/POST /api/v1/research`, `DELETE /api/v1/research/:id`.
- **Persistence:** `ResearchService` resolves the Portal subject/email to a local user; `ResearchRepository` scopes CRUD to that user. Duplicate creation maps to HTTP `409`.
- **Auth:** The web sends the bearer token when present. Without it, list calls may fail and the Add button is disabled.

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant Web as QuantAI Web
  participant API as QuantAI API
  participant MDE as MarketDataEngine
  participant Source as Public market/news sources
  participant Repo as In-memory SourcesRepository

  User->>Web: Open Market Intelligence
  Web->>API: GET /api/v1/market/overview
  API->>MDE: Request benchmark snapshots
  MDE->>Source: Fetch delayed benchmark data
  Source-->>MDE: Provider data or failure
  MDE-->>API: Snapshot with provenance / stale / unavailable
  API-->>Web: Market response
  User->>Web: Open News Intelligence
  Web->>API: GET /api/v1/news
  API->>Repo: Read indexed public-source items
  Repo-->>API: Process-local items and count
  API-->>Web: Items, response time, and current freshness flag
```

## UI states

- **Market:** loading/checking, API unreachable, stale/delayed data, unavailable source, and recoverable request failure.
- **News:** loading, feed error with retry, empty feed, empty category, populated story cards, and freshness/timestamp.
- **Crawl:** queued/running progress, current source, completed/skipped/failed counts, or a clear queueing error.
- **Watchlist:** loading, load error, empty state, empty search, duplicate symbol, save/remove error, and explicit unavailable coverage.

## E2E acceptance paths

### Market context

1. Open `/dashboard`; verify the session, freshness state, market cards, chart, and active-call area.
2. Change the chart range and interval; verify the history request and chart update.
3. Stop or disconnect the market source in a test environment; verify an unavailable/stale explanation and no replacement quote.
4. Open `/market-intelligence`; verify the same quote provenance, VIX-based volatility regime when available, and the explicit empty state for breadth.

### Public news

1. Open `/config`, inspect configured sources, and queue a crawl.
2. Observe the job progress/status updates and completion on the UI.
3. Open `/news-intelligence`; verify the new indexed items, source attribution, timestamp, and freshness.
4. Change category tabs, use Refresh, and verify the active filter and empty/error states. Treat `checkedAt` as response time, not source-crawl time.

### Personal watchlist

1. With a Portal bearer token, add a unique symbol/company pair and verify it appears selected.
2. Search for the item, add the same symbol again, and verify a conflict message.
3. Remove the item and verify it disappears.
4. Verify that the coverage panel says values are unavailable rather than displaying fabricated market fields.
