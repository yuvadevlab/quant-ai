/**
 * @file apps/api/src/common/engine-auth.util.ts
 * @description Builds authenticated headers for M2M and user-forwarded calls to quant-engine.
 */

export function buildQuantEngineHeaders(
  incomingAuth?: string,
): Record<string, string> {
  const headers: Record<string, string> = {
    "content-type": "application/json",
  };
  const m2mKey = process.env.DEVLAB_M2M_API_KEY?.trim();
  if (incomingAuth?.startsWith("Bearer ")) {
    headers["authorization"] = incomingAuth;
  } else if (m2mKey) {
    headers["x-api-key"] = m2mKey;
  }
  return headers;
}
