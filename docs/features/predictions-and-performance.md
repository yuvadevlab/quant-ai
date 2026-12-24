# Prediction Ledger & Performance Analytics

Covers `/trading-calls`, `/prediction-tracker`, `/prediction-tracker/:id`, and `/performance-analytics`.

## User perspective

### Prediction Tracker

1. The user opens `/prediction-tracker` and reviews the ledger.
2. Search, index/status filters, page size, and pagination narrow the displayed rows.
3. **Scan for Setups** reports scan progress and a created/skipped summary.
4. **Refresh Prices** updates eligible active option values.
5. Selecting a row opens the detailed record. Prediction SSE updates refresh the table.

### Prediction detail

The detail report presents the original thesis and status, entry/stop/target levels, freshness/pricing basis, progress, lifecycle/history, and linked evidence. A manual exact-LTP entry is a distinct user update, not a broker quote or order action.

### Performance Analytics

The page separates **opportunity metrics** (published/triggered/missed-entry information) from **simulated trade metrics** (closed trades, win rate, average R, profit factor, drawdown). If the ledger has no closed trades, the page does not imply a measured win rate.

## Technical perspective

- **UI:** `PredictionsPage`, `PredictionsToolbar`, `PredictionDetailPage`, `PredictionLtpForm`, `AnalyticsPage`, `use-analytics-data.ts`.
- **List/detail:** `GET /api/v1/predictions`, `GET /api/v1/predictions/:id`.
- **Scan:** `POST /api/v1/predictions/scan` → `PredictionsService.scanAndPublish()` → `fetchScannerSetups()` → quant engine `POST /compute/scan`. The repository associates strategy/config and source snapshot records, rejects duplicate active setups, persists a new prediction and initial lifecycle event, then emits `predictions.updated`.
- **Refresh:** `POST /api/v1/predictions/refresh` reprices active eligible rows through quant engine `POST /compute/estimate-option-prices`. The lifecycle rules preserve exact manual updates instead of overwriting them with model estimates.
- **Manual exact LTP:** `PATCH /api/v1/predictions/:id/ltp` is validated by `updatePredictionLtpSchema`, updates the record through the tracking utility, appends a price event, and emits `predictions.updated`.
- **Analytics:** `GET /api/v1/performance/summary` returns separate opportunity/trade rollups. The web also loads prediction rows for open-position display.
- **Persistence:** PostgreSQL prediction rows reference instrument, strategy version, config version, data snapshot, and lifecycle events. The list API includes resource links correlated from indexed news.
- **Realtime:** `/api/v1/events/stream` carries the `predictions.updated` notification; clients reload durable records from the API.

## UI states and lifecycle integrity

- Loading and fetch failures include a retry path.
- Empty ledger and no-filter-results are distinct from API failure.
- Scan and refresh controls are disabled while their operation is in progress.
- `PUBLISHED`, `TRIGGERED`, `TARGET_HIT`, `STOP_HIT`, `EXPIRED`, and `INVALIDATED` describe lifecycle outcomes; they are not brokerage order statuses.
- Initial thesis, source snapshot, and published prediction are retained. Follow-on price/lifecycle information is recorded as events.
- An estimated theoretical option price is not an observed exchange print. A manual LTP is labeled as user supplied/exact rather than verified exchange data.

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant Web as Prediction Tracker
  participant API as QuantAI API
  participant Engine as Quant Engine
  participant DB as PostgreSQL ledger
  participant SSE as Realtime SSE

  User->>Web: Scan for Setups
  Web->>API: POST /api/v1/predictions/scan
  API->>Engine: POST /compute/scan
  Engine-->>API: Setups computed from delayed benchmark inputs
  API->>DB: Persist source snapshot, prediction, initial event
  API->>SSE: Emit predictions.updated
  API-->>Web: Scanned / created / skipped counts
  Web->>API: GET /api/v1/predictions
  API->>DB: Read durable ledger records
  DB-->>API: Predictions and event history
  API-->>Web: Updated table and detail links
```

## E2E acceptance path

1. Open `/prediction-tracker`; verify rows, explicit freshness/pricing basis, filters, and pagination.
2. Run **Scan for Setups** with the engine available. Verify progress, scan counts, new ledger rows, and `predictions.updated` reload.
3. Open a row and verify the detail route matches the same prediction ID and includes its levels, thesis, linked resources, and event history.
4. Submit a valid manual LTP and verify the displayed current value/history update; then run a model refresh and verify the manual value is not overwritten.
5. Open `/performance-analytics`; verify opportunity metrics remain distinct from closed-trade metrics and empty denominators are not presented as measured results.
6. Repeat with API/engine unavailable and verify actionable errors rather than success-shaped data.

No step in this workflow submits, schedules, or routes an order to a broker.
