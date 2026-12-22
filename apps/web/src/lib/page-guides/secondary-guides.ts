/**
 * @file apps/web/src/lib/page-guides/secondary-guides.ts
 * @description Plain-English guides for Assistant, Config, and Profile pages.
 */

import type { PageGuideContent } from "./types";

export const ASSISTANT_GUIDE: PageGuideContent = {
  title: "Using the AI Research Assistant",
  description:
    "Ask plain-English questions about trends, option Greeks, calls, and news — backed by deterministic tools.",
  items: [
    {
      term: "What to Ask (Newbie to Pro)",
      tag: "How to Use",
      explanation:
        "Ask to explain any chart term, walk through an option call's risk/reward, compare expiry theta decay, or summarize crawled RBI/SEBI and market headlines.",
      example:
        '"Explain why a 1-day expiry NIFTY CE loses value fast if the market stays sideways."',
    },
    {
      term: "DevLab AI Studio Gateway",
      tag: "Centralized AI",
      explanation:
        "All LLM routing, fallbacks, and usage tracking run securely through DevLab AI Studio Gateway.",
    },
    {
      term: "No Hallucinated Math",
      tag: "Safety",
      explanation:
        "Prices, Greeks, freshness, and predictions come from QuantAI's deterministic engine and database. The assistant explains evidence — it should never invent live prices.",
    },
  ],
};

export const CONFIG_GUIDE: PageGuideContent = {
  title: "Configuration Console Guide",
  description:
    "Manage public crawl sources, monitor live ingestion progress, and review versioned research defaults.",
  items: [
    {
      term: "Configured Public Sources & Run Crawl Job",
      tag: "Live Ingestion",
      explanation:
        "Shows approved HTTPS RSS feeds and regulatory portals (Economic Times, LiveMint, RBI, SEBI). Click 'Run Crawl Job' to queue an asynchronous refresh — the live progress bar tracks Total, Completed, Skipped, and Failed items in real time.",
    },
    {
      term: "Why Crawling Respects Permissions",
      tag: "Safety",
      explanation:
        "Sources check robots.txt, block unsafe internal URLs, and deduplicate headlines automatically. Anti-bot gated sites are never scraped.",
    },
    {
      term: "Versioned Defaults (v1 Active)",
      tag: "Auditability",
      explanation:
        "Strategy, freshness, indicator, and risk thresholds are versioned so every past prediction stays tied to the exact baseline used when it was published.",
    },
  ],
};

export const PROFILE_GUIDE: PageGuideContent = {
  title: "Profile & Preferences Guide",
  description:
    "Manage your DevLab Portal sign-in session, Light/Dark theme, and default research preferences.",
  items: [
    {
      term: "DevLab Portal SSO",
      tag: "Account",
      explanation:
        "QuantAI uses DevLab Portal single sign-on (RS256) so you never maintain separate passwords across ecosystem apps.",
    },
    {
      term: "Appearance (Light & Dark Theme)",
      tag: "Comfort",
      explanation:
        "Switch between the crisp slate-blue Light theme and calm charcoal-slate Dark theme. Applied instantly across every chart, table, and dialog.",
    },
    {
      term: "Default Research Preferences",
      tag: "Personalization",
      explanation:
        "Save your preferred currency (INR/USD), exchange (NSE/BSE), call horizon, and instrument focus (such as Options Chain) synced to your profile.",
    },
  ],
};
