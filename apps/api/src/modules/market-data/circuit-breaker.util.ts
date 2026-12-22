/**
 * @file apps/api/src/modules/market-data/circuit-breaker.util.ts
 * @description Reusable TTL cache, retry helper, and circuit-breaker state tracker for market-data providers.
 */

import { CircuitState } from "@quant-ai/shared-types";

export interface CircuitBreakerOptions {
  readonly failureThreshold: number;
  readonly cooldownMs: number;
}

export class ProviderCircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private consecutiveFailures = 0;
  private openedAtMs: number | null = null;
  private lastSuccessAt: string | null = null;
  private lastErrorAt: string | null = null;
  private lastErrorMsg: string | null = null;
  private lastLatencyMs: number | null = null;

  constructor(private readonly options: CircuitBreakerOptions) {}

  canAttempt(nowMs: number = Date.now()): boolean {
    if (this.state === CircuitState.CLOSED) return true;
    if (this.state === CircuitState.OPEN && this.openedAtMs !== null) {
      if (nowMs - this.openedAtMs >= this.options.cooldownMs) {
        this.state = CircuitState.HALF_OPEN;
        return true;
      }
      return false;
    }
    return true;
  }

  recordSuccess(latencyMs: number): void {
    this.state = CircuitState.CLOSED;
    this.consecutiveFailures = 0;
    this.openedAtMs = null;
    this.lastLatencyMs = Math.round(latencyMs);
    this.lastSuccessAt = new Date().toISOString();
    this.lastErrorMsg = null;
  }

  recordFailure(error: unknown, latencyMs: number): void {
    this.consecutiveFailures += 1;
    this.lastLatencyMs = Math.round(latencyMs);
    this.lastErrorAt = new Date().toISOString();
    this.lastErrorMsg = error instanceof Error ? error.message : String(error);
    if (this.consecutiveFailures >= this.options.failureThreshold) {
      this.state = CircuitState.OPEN;
      this.openedAtMs = Date.now();
    }
  }

  snapshot() {
    return {
      circuitState: this.state,
      consecutiveFailures: this.consecutiveFailures,
      lastSuccessAt: this.lastSuccessAt,
      lastErrorAt: this.lastErrorAt,
      lastErrorMsg: this.lastErrorMsg,
      lastLatencyMs: this.lastLatencyMs,
    };
  }
}

export class TtlCache<T> {
  private entry: { readonly value: T; readonly expiresAtMs: number } | null = null;

  constructor(private readonly ttlMs: number) {}

  get(nowMs: number = Date.now()): T | null {
    if (!this.entry || nowMs >= this.entry.expiresAtMs) return null;
    return this.entry.value;
  }

  getStale(): T | null {
    return this.entry?.value ?? null;
  }

  set(value: T, nowMs: number = Date.now()): void {
    this.entry = { value, expiresAtMs: nowMs + this.ttlMs };
  }
}

export async function withRetries<T>(
  operation: () => Promise<T>,
  maxAttempts: number = 2,
  baseDelayMs: number = 250,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, baseDelayMs * attempt));
      }
    }
  }
  throw lastError;
}
