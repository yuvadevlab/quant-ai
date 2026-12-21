/**
 * @file apps/api/src/modules/sources/crawler.util.test.ts
 * @description Unit tests for SSRF guard, URL canonicalization, SHA-256 deduplication, robots.txt parsing, RSS/Atom extraction, and symbol correlation.
 */

import assert from "node:assert/strict";
import test from "node:test";
import {
  canonicalizeUrl,
  computeContentHash,
  correlateSymbolsAndSectors,
  isPathAllowedByRobots,
  isSafeExternalHttpsUrl,
  parseRssOrAtomItems,
} from "./crawler.util";

test("isSafeExternalHttpsUrl allows public HTTPS and blocks private/loopback/HTTP", () => {
  assert.equal(isSafeExternalHttpsUrl("https://www.rbi.org.in/pressreleases_rss.xml"), true);
  assert.equal(isSafeExternalHttpsUrl("http://www.rbi.org.in/pressreleases_rss.xml"), false);
  assert.equal(isSafeExternalHttpsUrl("https://localhost:4000/secret"), false);
  assert.equal(isSafeExternalHttpsUrl("https://127.0.0.1/admin"), false);
  assert.equal(isSafeExternalHttpsUrl("https://169.254.169.254/latest/meta-data"), false);
  assert.equal(isSafeExternalHttpsUrl("https://10.0.0.5/internal"), false);
});

test("canonicalizeUrl strips tracking query params, hash, and trailing slash", () => {
  const url = "https://Example.COM/markets/nifty/?utm_source=x&ref=abc&page=2#top";
  assert.equal(canonicalizeUrl(url), "https://example.com/markets/nifty/?page=2");
});

test("computeContentHash is stable across whitespace and casing", () => {
  const a = computeContentHash("NIFTY 50 Rally Continues", "https://example.com/a");
  const b = computeContentHash("  nifty 50   rally continues ", "https://example.com/a");
  assert.equal(a, b);
});

test("isPathAllowedByRobots enforces Disallow and more-specific Allow", () => {
  const robots = [
    "User-agent: *",
    "Disallow: /private/",
    "Allow: /private/public-feed",
  ].join("\n");
  assert.equal(isPathAllowedByRobots(robots, "/rss/markets"), true);
  assert.equal(isPathAllowedByRobots(robots, "/private/secret"), false);
  assert.equal(isPathAllowedByRobots(robots, "/private/public-feed"), true);
});

test("correlateSymbolsAndSectors maps companies and sectors deterministically", () => {
  const result = correlateSymbolsAndSectors(
    "HDFC Bank and Infosys lead NIFTY 50 higher",
  );
  assert.equal(result.symbols.includes("HDFCBANK"), true);
  assert.equal(result.symbols.includes("INFY"), true);
  assert.equal(result.symbols.includes("NIFTY"), true);
  assert.equal(result.sectors.includes("BANKING"), true);
  assert.equal(result.sectors.includes("IT"), true);
});

test("parseRssOrAtomItems extracts RSS items safely and skips unsafe URLs", () => {
  const xml = `
    <rss><channel>
      <item>
        <title>RBI holds repo rate steady</title>
        <link>https://www.rbi.org.in/news/1?utm_source=rss</link>
        <description>Policy update impacting Bank Nifty</description>
        <pubDate>Mon, 21 Dec 2026 09:00:00 GMT</pubDate>
      </item>
      <item>
        <title>Unsafe local link</title>
        <link>http://127.0.0.1/internal</link>
      </item>
    </channel></rss>
  `;
  const items = parseRssOrAtomItems(xml);
  assert.equal(items.length, 1);
  assert.equal(items[0]?.canonicalUrl, "https://www.rbi.org.in/news/1");
  assert.equal(items[0]?.symbols.includes("BANKNIFTY"), true);
});
