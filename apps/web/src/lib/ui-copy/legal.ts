/**
 * @file apps/web/src/lib/ui-copy/legal.ts
 * @description Centralized UI copy for QuantAI Privacy Policy and Terms of Service pages.
 */

export const LEGAL_ROUTES = {
  PRIVACY_POLICY: "/privacy-policy",
  TERMS_OF_SERVICE: "/terms-of-service",
} as const;

export const REQUEST_ACCESS_COPY = {
  LABEL: "Request Access",
  URL: `${(process.env.NEXT_PUBLIC_DEVLAB_PORTAL_WEB_URL || "https://portal-yuvadevlab.vercel.app").replace(/\/+$/, "")}/request-access?app=quant-ai`,
} as const;

export const QUANT_LEGAL_COPY = {
  PRIVACY: {
    TITLE: "Privacy Policy",
    SUBTITLE:
      "How QuantAI handles account authentication, market research preferences, and non-monetization commitments.",
    META_TITLE: "Privacy Policy — QuantAI",
    META_DESCRIPTION:
      "Privacy commitments, zero data selling policy, and research data handling in QuantAI.",
    SECTIONS: [
      {
        key: "no-selling",
        title: "Zero Data Monetization",
        description:
          "QuantAI never sells, rents, or trades your identity details, watchlists, or research history with advertisers or data brokers.",
      },
      {
        key: "auth-data",
        title: "Authentication & Identity",
        description:
          "Access is managed via DevLab Portal RS256 OIDC authentication. QuantAI validates public JWKS tokens and never stores your plaintext password.",
      },
      {
        key: "research-data",
        title: "Research Preferences & Notes",
        description:
          "Saved strategies, prediction ledger entries, and configuration settings are scoped strictly to your account workspace.",
      },
      {
        key: "contact",
        title: "Questions & Data Rights",
        description:
          "Reach out to yuva.devlab@gmail.com for any privacy inquiries or data deletion requests.",
      },
    ],
  },
  TERMS: {
    TITLE: "Terms of Service",
    SUBTITLE: "Educational and informational research disclaimer governing your use of QuantAI.",
    META_TITLE: "Terms of Service — QuantAI",
    META_DESCRIPTION:
      "Terms of Service, SEBI non-advisory disclaimer, and research usage guidelines for QuantAI.",
    SECTIONS: [
      {
        key: "education",
        title: "For Research & Education Only",
        description:
          "QuantAI is a personal Indian market research workstation providing delayed benchmark context and modeled options math. Nothing in QuantAI constitutes investment advice or a SEBI-registered recommendation.",
      },
      {
        key: "freshness",
        title: "Data Freshness & Modeling Assumptions",
        description:
          "Market data may be delayed, cached, or modeled using assumptions such as Black-76 pricing. Always verify live quotes and risk parameters with your broker before placing trades.",
      },
      {
        key: "access",
        title: "Authorized Use",
        description:
          "Operator access is governed by DevLab Portal identity controls. Automated scraping or abuse of shared API endpoints is prohibited.",
      },
      {
        key: "contact",
        title: "Contact",
        description: "Direct legal, disclaimer, or compliance inquiries to yuva.devlab@gmail.com.",
      },
    ],
  },
} as const;
