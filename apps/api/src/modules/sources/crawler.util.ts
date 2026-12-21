/**
 * @file apps/api/src/modules/sources/crawler.util.ts
 * @description SSRF-safe crawling utilities: URL canonicalization, SHA-256 deduplication, robots.txt parsing, RSS/Atom extraction, and deterministic symbol correlation.
 */

import { createHash } from "node:crypto";
import { SYMBOL_CORRELATION_RULES } from "@quant-ai/shared-types";

const BLOCKED_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^0\.0\.0\.0$/,
  /^\[?::1\]?$/,
];

const TRACKING_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "ref",
  "fbclid",
  "gclid",
];

export interface ExtractedFeedItem {
  readonly title: string;
  readonly url: string;
  readonly canonicalUrl: string;
  readonly contentHash: string;
  readonly summary: string | null;
  readonly publishedAt: string | null;
  readonly symbols: readonly string[];
  readonly sectors: readonly string[];
}

export function isSafeExternalHttpsUrl(rawUrl: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:") {
    return false;
  }
  return !BLOCKED_HOST_PATTERNS.some((pattern) => pattern.test(parsed.hostname));
}

export function canonicalizeUrl(rawUrl: string): string {
  const parsed = new URL(rawUrl);
  parsed.hostname = parsed.hostname.toLowerCase();
  parsed.hash = "";
  for (const key of TRACKING_PARAMS) {
    parsed.searchParams.delete(key);
  }
  const normalized = parsed.toString().replace(/\/+$/, "");
  return normalized;
}

export function computeContentHash(title: string, canonicalUrl: string): string {
  const normalized = `${title.trim().toLowerCase().replace(/\s+/g, " ")}|${canonicalUrl}`;
  return createHash("sha256").update(normalized).digest("hex");
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string | null {
  const match = block.match(
    new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i"),
  );
  return match?.[1] ? decodeXmlEntities(match[1]) : null;
}

function extractAtomLink(block: string): string | null {
  const match = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?>/i);
  return match?.[1]?.trim() ?? null;
}

export function correlateSymbolsAndSectors(text: string): {
  readonly symbols: readonly string[];
  readonly sectors: readonly string[];
} {
  const lower = ` ${text.toLowerCase()} `;
  const symbols = new Set<string>();
  const sectors = new Set<string>();

  for (const rule of SYMBOL_CORRELATION_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      symbols.add(rule.symbol);
      sectors.add(rule.sector);
    }
  }
  return {
    symbols: Array.from(symbols),
    sectors: Array.from(sectors),
  };
}

export function isPathAllowedByRobots(
  robotsTxt: string,
  targetPath: string,
  userAgent = "QuantAI-ResearchBot",
): boolean {
  const lines = robotsTxt.split(/\r?\n/);
  const targetUa = userAgent.toLowerCase();
  let activeAgentMatch = false;
  const disallows: string[] = [];
  const allows: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const directive = line.slice(0, colonIdx).trim().toLowerCase();
    const value = line.slice(colonIdx + 1).trim();

    if (directive === "user-agent") {
      const ua = value.toLowerCase();
      activeAgentMatch = ua === "*" || targetUa.includes(ua);
      continue;
    }
    if (!activeAgentMatch || !value) continue;

    if (directive === "disallow") {
      disallows.push(value);
    } else if (directive === "allow") {
      allows.push(value);
    }
  }

  let matchedDisallowLen = -1;
  for (const prefix of disallows) {
    if (targetPath.startsWith(prefix) && prefix.length > matchedDisallowLen) {
      matchedDisallowLen = prefix.length;
    }
  }
  if (matchedDisallowLen === -1) return true;

  for (const prefix of allows) {
    if (targetPath.startsWith(prefix) && prefix.length >= matchedDisallowLen) {
      return true;
    }
  }
  return false;
}

export function parseRssOrAtomItems(xml: string): ExtractedFeedItem[] {
  const items: ExtractedFeedItem[] = [];
  const rssMatches = xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi);
  for (const match of rssMatches) {
    const block = match[1];
    if (!block) continue;
    const title = extractTag(block, "title");
    const link = extractTag(block, "link");
    const summary = extractTag(block, "description");
    const pubDate = extractTag(block, "pubDate");
    if (!title || !link || !isSafeExternalHttpsUrl(link)) continue;

    const canonicalUrl = canonicalizeUrl(link);
    const parsedDate = pubDate ? Date.parse(pubDate) : NaN;
    const { symbols, sectors } = correlateSymbolsAndSectors(
      `${title} ${summary ?? ""}`,
    );

    items.push({
      title,
      url: link,
      canonicalUrl,
      contentHash: computeContentHash(title, canonicalUrl),
      summary,
      publishedAt: Number.isFinite(parsedDate)
        ? new Date(parsedDate).toISOString()
        : null,
      symbols,
      sectors,
    });
  }

  if (items.length > 0) return items;

  const atomMatches = xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi);
  for (const match of atomMatches) {
    const block = match[1];
    if (!block) continue;
    const title = extractTag(block, "title");
    const link = extractAtomLink(block);
    const summary = extractTag(block, "summary") ?? extractTag(block, "content");
    const pubDate =
      extractTag(block, "published") ?? extractTag(block, "updated");
    if (!title || !link || !isSafeExternalHttpsUrl(link)) continue;

    const canonicalUrl = canonicalizeUrl(link);
    const parsedDate = pubDate ? Date.parse(pubDate) : NaN;
    const { symbols, sectors } = correlateSymbolsAndSectors(
      `${title} ${summary ?? ""}`,
    );

    items.push({
      title,
      url: link,
      canonicalUrl,
      contentHash: computeContentHash(title, canonicalUrl),
      summary,
      publishedAt: Number.isFinite(parsedDate)
        ? new Date(parsedDate).toISOString()
        : null,
      symbols,
      sectors,
    });
  }

  return items;
}
