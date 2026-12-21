/**
 * @file apps/api/src/modules/news/ssrf-guard.util.ts
 * @description Re-exports the canonical SSRF guard from the shared crawl utilities.
 */

export { isSafeExternalHttpsUrl } from "../sources/crawler.util";
