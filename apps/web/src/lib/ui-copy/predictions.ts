/**
 * @file apps/web/src/lib/ui-copy/predictions.ts
 * @description Predictions and analytics UI copy catalog.
 */

export const PREDICTIONS_UI_COPY = {
  predictions: {
    title: "Index Options Predictions",
    subtitle:
      "Predicted next move for NIFTY 50, BANKNIFTY, and SENSEX with ATM option contract buy levels, estimated Black-76 premium, stop-loss, and targets.",
    tableHeading: "Active & Historical Calls",
    scanButton: "Scan for Setups",
    scanningButton: "Scanning...",
    refreshButton: "Refresh Prices",
    refreshingButton: "Refreshing...",
    errorLoad: "Unable to load predictions.",
    errorScan: "Unable to run market scan.",
    scanSummaryPrefix: "Scan complete:",
    scanningStatus: "Scanning NIFTY, BANKNIFTY, and SENSEX index options...",
    scanProgressAria: "Market scan progress",
    backToPredictions: "Back to Predictions",
    detailLoading: "Loading prediction details...",
    detailNotFound: "Prediction not found.",
    clickRowHint:
      "Select any call to open its full analysis, levels, and linked evidence resources.",
    detail: {
      entryLabel: "Suggested Entry",
      currentLabel: "Current Price",
      moveLabel: "Move From Entry",
      stopLossLabel: "Stop-Loss",
      targetsLabel: "Targets",
      riskRewardLabel: "Risk / Reward",
      strategyLabel: "Strategy",
      freshnessLabel: "Pricing Basis",
      expiryLabel: "Expiry",
      breakevenLabel: "Breakeven (at Expiry)",
      dteLabel: "Days to Expiry",
      setupScoreLabel: "Setup Score",
      progressHeading: "Risk–Reward Progress",
      progressSlPrefix: "SL",
      progressEntryPrefix: "Entry",
      progressTargetPrefix: "T1",
      reasoningHeading: "Reasoning",
      invalidationHeading: "Invalidation Conditions",
      resourcesHeading: "Linked Evidence & Resources",
      noResources: "No correlated news or regulatory updates matched this index yet.",
    },
    ltpForm: {
      heading: "Update Exact Observed LTP",
      description:
        "Enter the exact option premium shown on your market terminal to replace the Black-76 estimate or track live movement.",
      inputLabel: "Exact Option LTP (₹)",
      inputPlaceholder: "e.g. 85.45",
      setAsEntryLabel: "Use as suggested entry and recalculate SL (-25%) and targets (+50% / +80%)",
      submitLabel: "Save Exact LTP",
      savingLabel: "Saving...",
      savedMessage: "Exact LTP saved and levels updated.",
      errorInvalid: "Enter a valid positive number for LTP.",
      errorSave: "Unable to save exact LTP. Check that the API is running.",
    },
    tableHeaders: [
      "Contract",
      "Side",
      "Est. Entry",
      "Est. Current",
      "Move From Entry",
      "Stop-Loss",
      "Target",
      "Status",
    ],
    emptyTitle: "No Published Predictions Yet",
    emptyDescription:
      "Every qualified call will appear permanently here with its suggested entry, live movement, stop-loss, targets, and immutable outcome log.",
  },
  analytics: {
    title: "Analytics & Accuracy",
    subtitle:
      "Win ratio, accuracy, movement from suggested entry, and risk-adjusted performance — separated honestly into opportunity and trade metrics.",
    opportunityHeading: "Opportunity Metrics (All Published Calls)",
    tradeHeading: "Trade Metrics (Closed Calls Only)",
    openPositionsHeading: "Open / Triggered Positions (Unrealized)",
    openPositionsHeaders: ["Contract", "Status", "Entry", "Current", "Move %"],
    emptyValue: "—",
    cards: {
      totalPublished: "Published Calls",
      triggered: "Triggered Calls",
      missedEntryRate: "Missed Entry Rate",
      winRate: "Win Ratio / Accuracy",
      closedTrades: "Closed Trades",
      avgR: "Average R",
      profitFactor: "Profit Factor",
      maxDrawdownR: "Max Drawdown (R)",
    },
    emptyTitle: "Waiting for Closed Predictions",
    emptyDescription:
      "Real win ratio, accuracy, and drawdown statistics appear automatically once live calls trigger and close. Zero artificial numbers are shown.",
  },
} as const;
