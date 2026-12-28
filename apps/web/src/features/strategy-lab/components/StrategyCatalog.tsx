"use client";

/**
 * @file apps/web/src/features/strategy-lab/components/StrategyCatalog.tsx
 * @description Displays configured strategies and their persisted validation status.
 */

import { useCallback, useEffect, useState } from "react";
import {
  ApiRoute,
  DEFAULT_SERVICE_URLS,
  QuantBadgeVariant,
  StrategyValidationStatus,
  type StrategyCatalogItemDto,
} from "@quant-ai/shared-types";
import {
  Heading,
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantCardGrid,
  QuantEmptyState,
  QuantNotice,
  Text,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

const COPY = UI_COPY.strategyCatalog;

/** Fetches and renders the configured strategy catalog without implying backtest results. */
export function StrategyCatalog() {
  const [strategies, setStrategies] = useState<readonly StrategyCatalogItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadStrategies = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(
        /\/+$/,
        "",
      );
      const response = await fetch(`${apiBase}${ApiRoute.STRATEGIES}`);
      if (!response.ok) {
        setError(true);
        return;
      }
      setStrategies((await response.json()) as StrategyCatalogItemDto[]);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadStrategies();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadStrategies]);

  return (
    <section className="qa-stack">
      <div className="qa-account-head">
        <div>
          <Heading as="h2" className="qa-section-title">
            {COPY.heading}
          </Heading>
          <Text variant="body-sm" color="muted">
            {COPY.subtitle}
          </Text>
        </div>
      </div>
      {loading ? (
        <Text variant="body-sm" color="muted">
          {COPY.loading}
        </Text>
      ) : error ? (
        <QuantNotice
          message={COPY.error}
          role="alert"
          severity="error"
          trailing={
            <QuantButton variant="outline" onClick={() => void loadStrategies()}>
              {COPY.retry}
            </QuantButton>
          }
        />
      ) : strategies.length === 0 ? (
        <QuantEmptyState title={COPY.emptyTitle} description={COPY.emptyDescription} />
      ) : (
        <QuantCardGrid>
          {strategies.map((strategy) => (
            <QuantCard
              key={strategy.slug}
              label={strategy.name}
              meta={`${COPY.horizonLabel}: ${COPY.horizons[strategy.horizon]}`}
              badge={
                <QuantBadge
                  variant={
                    strategy.validationStatus === StrategyValidationStatus.VALIDATED
                      ? QuantBadgeVariant.ACCENT
                      : QuantBadgeVariant.DEFAULT
                  }
                >
                  {COPY.validationStatus[strategy.validationStatus]}
                </QuantBadge>
              }
              hint={strategy.slug}
            >
              <Text variant="body-sm" color="muted">
                {strategy.description}
              </Text>
            </QuantCard>
          ))}
        </QuantCardGrid>
      )}
      <Text variant="body-sm" color="muted">
        {COPY.executionNotice}
      </Text>
    </section>
  );
}
