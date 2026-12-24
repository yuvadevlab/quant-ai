/**
 * @file apps/web/src/lib/page-guides/secondary-guides.ts
 * @description Plain-English guides for Assistant, Config, and Profile pages.
 */

import type { PageGuideContent } from "./types";

export const ASSISTANT_GUIDE: PageGuideContent = {
  title: "Using the AI Research Assistant",
  description:
    "Ask questions in everyday language, learn unfamiliar terms, and understand which data or assumptions support an answer.",
  items: [
    {
      term: "What to Ask (Newbie to Pro)",
      tag: "How to Use",
      explanation:
        "Ask for a definition, a step-by-step explanation, a comparison, or a summary of available news. Include the index, contract, timeframe, and what you already know for a more focused answer.",
      example:
        '"Explain in plain language why a short-dated NIFTY Call can lose time value while the index is flat."',
    },
    {
      term: "DevLab AI Studio Gateway",
      tag: "Centralized AI",
      explanation:
        "Questions are sent through the DevLab AI Studio Gateway configured for this app. If the gateway is unavailable or not configured, the assistant may not answer.",
      detail:
        "QuantAI does not manage separate model-provider keys in this interface; gateway availability is separate from market-feed availability.",
    },
    {
      term: "No Hallucinated Math",
      tag: "Safety",
      explanation:
        "Treat generated explanations as a starting point. Confirm any quoted price, Greek, freshness label, or prediction in the corresponding QuantAI data view.",
      detail:
        "AI text can be incomplete or wrong. Only use values shown with a verified source and explicit pricing basis; never treat a chat answer as an order.",
    },
  ],
};

export const CONFIG_GUIDE: PageGuideContent = {
  title: "Configuration Console Guide",
  description:
    "See which public sources and research defaults are configured, and understand the status of a crawl job.",
  items: [
    {
      term: "Configured Public Sources & Run Crawl Job",
      tag: "Live Ingestion",
      explanation:
        "A source is a configured public feed or site used to collect headlines. Run Crawl Job queues a refresh; Total, Completed, Skipped, and Failed describe that job's progress.",
      detail:
        "A successful crawl does not mean every source published new stories; check each source's health and last successful run.",
    },
    {
      term: "Why Crawling Respects Permissions",
      tag: "Safety",
      explanation:
        "QuantAI is designed to use permitted public sources, check crawl restrictions, reject unsafe URLs, and avoid duplicate stories. It does not bypass sign-in or anti-bot barriers.",
      detail:
        "A listed source is not an endorsement. Follow the source's terms and applicable law when reviewing or sharing its content.",
    },
    {
      term: "Versioned Defaults (v1 Active)",
      tag: "Auditability",
      explanation:
        "Versioned defaults record which strategy, freshness, indicator, and risk settings were active. This helps explain how a research result was produced.",
      detail:
        "A version label identifies configuration history; it does not certify that a strategy is profitable or suitable for you.",
    },
  ],
};

export const PROFILE_GUIDE: PageGuideContent = {
  title: "Profile & Preferences Guide",
  description:
    "Manage your account session, display theme, and default filters without changing market data or placing trades.",
  items: [
    {
      term: "DevLab Portal SSO",
      tag: "Account",
      explanation:
        "Your QuantAI sign-in is provided by DevLab Portal single sign-on. Use the account controls to sign out of this app.",
      detail:
        "Profile display details come from the authenticated session; QuantAI does not store a separate password here.",
    },
    {
      term: "Appearance (Light & Dark Theme)",
      tag: "Comfort",
      explanation:
        "Choose Light or Dark to change the app's colors. This affects presentation only; it does not change values or calculations.",
    },
    {
      term: "Default Research Preferences",
      tag: "Personalization",
      explanation:
        "Choose default currency, exchange, research horizon, and instrument focus. These preferences help set up the interface; they are not investment recommendations.",
      detail:
        "Preferences are stored locally and, when the API is available, synchronized to your profile. Time zone is displayed as IST.",
    },
  ],
};

export const NEWS_GUIDE: PageGuideContent = {
  title: "Understanding News Intelligence",
  description:
    "Learn how stories are categorized, what freshness and source labels mean, and how to verify a headline.",
  items: [
    {
      term: "Stocks, Market, and Macro filters",
      tag: "Category rules",
      explanation:
        "Filters use extracted story tags, not an AI opinion about importance. A story with a stock symbol appears under Stocks; otherwise a sector tag places it under Market; stories with neither appear under Macro.",
      detail:
        "Rules are applied in that order, so a story with both a symbol and sector tag appears only under Stocks.",
      example: "A tagged INFY story appears under Stocks even if it also has an IT sector tag.",
    },
    {
      term: "Source and reliability label",
      tag: "Provenance",
      explanation:
        "Each card identifies the publisher and shows the reliability category assigned to that configured source. Open the original article to verify its claims and context.",
      detail:
        "The label is source metadata—not a fact-check, ranking of a story, or guarantee that every report is correct.",
    },
    {
      term: "Freshness and snapshot time",
      tag: "Data status",
      explanation:
        "The freshness badge describes whether the indexed feed snapshot is available. Snapshot checked is when QuantAI assembled the response; an article's publication time is shown separately.",
      detail:
        "A Live badge does not mean every article was published moments ago or that related prices are real-time.",
    },
    {
      term: "Headline summaries and tags",
      tag: "How to read a story",
      explanation:
        "Summaries and extracted symbols or sectors help you scan a story. Missing summary text means the source did not provide one; tags are labels, not a prediction or relevance score.",
      example:
        "A symbol tag tells you the article mentions or is associated with that company; it does not imply a buy or sell view.",
    },
    {
      term: "Source health and crawl jobs",
      tag: "Where to investigate",
      explanation:
        "Use Config Console to inspect configured sources and queue a crawl. A crawl can complete without finding new articles, so check job counts and source health.",
      detail:
        "Collected stories are informational context. Verify dates, claims, and any market impact against the original source and current data.",
    },
  ],
};
