/**
 * @file apps/api/src/modules/news/ssrf-guard.util.ts
 * @description Validates external feed URLs to prevent SSRF against private or metadata hosts.
 */

const BLOCKED_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^\[?::1\]?$/,
];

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
  const hostname = parsed.hostname;
  return !BLOCKED_HOST_PATTERNS.some((pattern) => pattern.test(hostname));
}
