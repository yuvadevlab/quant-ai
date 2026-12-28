"use client";

/**
 * @file apps/web/src/features/predictions/components/PredictionResources.tsx
 * @description Linked evidence news and regulatory updates section for a prediction detail page.
 */

import { Heading, QuantCard, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

export interface PredictionResourceItem {
  readonly id: string;
  readonly title: string;
  readonly url: string;
  readonly source: string;
  readonly publishedAt: string | null;
}

export function PredictionResources({
  resources,
}: {
  readonly resources: readonly PredictionResourceItem[];
}) {
  const copy = UI_COPY.predictions.detail;

  return (
    <section className="qa-stack">
      <Heading as="h2" className="qa-section-title">
        {copy.resourcesHeading}
      </Heading>
      {resources.length > 0 ? (
        <div className="qa-grid-2">
          {resources.map((res) => (
            <a
              key={res.id}
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              className="qa-news-link"
            >
              <QuantCard
                label={res.source}
                meta={
                  res.publishedAt
                    ? new Date(res.publishedAt).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : undefined
                }
              >
                <span className="qa-news-title">{res.title}</span>
              </QuantCard>
            </a>
          ))}
        </div>
      ) : (
        <QuantCard>
          <Text variant="body-sm" color="muted">
            {copy.noResources}
          </Text>
        </QuantCard>
      )}
    </section>
  );
}
