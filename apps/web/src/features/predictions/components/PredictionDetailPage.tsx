"use client";

/**
 * @file apps/web/src/features/predictions/components/PredictionDetailPage.tsx
 * @description Dedicated detail page for a single immutable prediction with levels, reasoning, Guide dialog, and linked evidence resources.
 */

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  ApiRoute,
  AppRoute,
  DEFAULT_SERVICE_URLS,
  QuantBadgeVariant,
} from "@quant-ai/shared-types";
import {
  Heading,
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantCardGrid,
  QuantField,
  QuantInput,
  QuantPageHeader,
  Text,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { PREDICTION_DETAIL_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { formatOptionAction } from "../format-action";

interface PredictionResourceItem {
  readonly id: string;
  readonly title: string;
  readonly url: string;
  readonly source: string;
  readonly publishedAt: string | null;
}

interface PredictionDetail {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly direction: string;
  readonly horizon: string;
  readonly status: string;
  readonly strategyName: string;
  readonly strategyVersion: string;
  readonly suggestedEntry: number;
  readonly currentPrice: number | null;
  readonly moveFromEntryPct: number | null;
  readonly stopLoss: number;
  readonly targets: readonly number[];
  readonly riskReward: number;
  readonly reasoning: string;
  readonly invalidationConditions: string;
  readonly confidenceMethodology: string;
  readonly publishedAt: string;
  readonly freshness: string;
  readonly resources: readonly PredictionResourceItem[];
}

function formatPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function PredictionDetailPage({ id }: { readonly id: string }) {
  const copy = UI_COPY.predictions;
  const [item, setItem] = useState<PredictionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [ltpValue, setLtpValue] = useState("");
  const [setAsEntry, setSetAsEntry] = useState(false);
  const [saving, setSaving] = useState(false);
  const [ltpFeedback, setLtpFeedback] = useState<string | null>(null);
  const [ltpError, setLtpError] = useState<string | null>(null);

  const apiBase = (
    process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API
  ).replace(/\/+$/, "");

  useEffect(() => {
    let active = true;

    fetch(`${apiBase}${ApiRoute.PREDICTIONS}/${encodeURIComponent(id)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PredictionDetail | null) => {
        if (!active) return;
        setItem(data);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setItem(null);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [apiBase, id]);

  async function handleSaveLtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLtpFeedback(null);
    setLtpError(null);

    const parsed = Number.parseFloat(ltpValue);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setLtpError(copy.ltpForm.errorInvalid);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(
        `${apiBase}${ApiRoute.PREDICTIONS}/${encodeURIComponent(id)}/ltp`,
        {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ltp: parsed, setAsEntry }),
        },
      );
      if (!res.ok) {
        setLtpError(copy.ltpForm.errorSave);
        return;
      }
      const updated = (await res.json()) as PredictionDetail;
      setItem(updated);
      setLtpValue("");
      setLtpFeedback(copy.ltpForm.savedMessage);
    } catch {
      setLtpError(copy.ltpForm.errorSave);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="qa-row-actions">
        <QuantButton variant="outline" size="sm" asChild>
          <Link href={AppRoute.PREDICTIONS}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>{copy.backToPredictions}</span>
          </Link>
        </QuantButton>
      </div>

      {loading ? (
        <Text variant="body-sm" color="muted">
          {copy.detailLoading}
        </Text>
      ) : !item ? (
        <QuantCard>
          <Text variant="body-sm" color="muted">
            {copy.detailNotFound}
          </Text>
        </QuantCard>
      ) : (
        <>
          <QuantPageHeader
            title={item.name}
            subtitle={`${item.strategyName} · v${item.strategyVersion} · ${item.confidenceMethodology}`}
            action={<PageGuideButton guide={PREDICTION_DETAIL_GUIDE} />}
          />

          <div className="qa-row-actions">
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>
              {formatOptionAction(item.symbol, item.direction)}
            </QuantBadge>
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>
              {item.status}
            </QuantBadge>
            <QuantBadge>
              {copy.detail.freshnessLabel}: {item.freshness}
            </QuantBadge>
            <QuantBadge>
              {copy.detail.riskRewardLabel}: {item.riskReward}R
            </QuantBadge>
            <QuantBadge>
              {copy.detail.moveLabel}:{" "}
              {item.moveFromEntryPct !== null
                ? `${item.moveFromEntryPct >= 0 ? "+" : ""}${item.moveFromEntryPct.toFixed(2)}%`
                : "—"}
            </QuantBadge>
          </div>

          <QuantCardGrid>
            <QuantCard
              label={copy.detail.entryLabel}
              value={formatPrice(item.suggestedEntry)}
            />
            <QuantCard
              label={copy.detail.currentLabel}
              value={formatPrice(item.currentPrice)}
            />
            <QuantCard
              label={copy.detail.stopLossLabel}
              value={formatPrice(item.stopLoss)}
            />
            <QuantCard
              label={copy.detail.targetsLabel}
              value={item.targets.map(formatPrice).join(" / ")}
            />
          </QuantCardGrid>

          <QuantCard>
            <form className="qa-stack" onSubmit={handleSaveLtp}>
              <div>
                <Heading as="h2" size="h4" className="qa-account-name">
                  {copy.ltpForm.heading}
                </Heading>
                <Text variant="body-sm" color="muted">
                  {copy.ltpForm.description}
                </Text>
              </div>
              <div className="qa-inline-form-row">
                <QuantField id="exact-ltp-input" label={copy.ltpForm.inputLabel}>
                  <QuantInput
                    id="exact-ltp-input"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder={copy.ltpForm.inputPlaceholder}
                    value={ltpValue}
                    onChange={(event) => setLtpValue(event.target.value)}
                    required
                  />
                </QuantField>
                <QuantButton type="submit" disabled={saving}>
                  {saving ? copy.ltpForm.savingLabel : copy.ltpForm.submitLabel}
                </QuantButton>
              </div>
              <label className="qa-checkbox-row">
                <input
                  type="checkbox"
                  checked={setAsEntry}
                  onChange={(event) => setSetAsEntry(event.target.checked)}
                />
                <Text variant="body-sm" color="muted">
                  {copy.ltpForm.setAsEntryLabel}
                </Text>
              </label>
              {ltpFeedback ? (
                <Text variant="body-sm">{ltpFeedback}</Text>
              ) : null}
              {ltpError ? (
                <Text variant="body-sm" color="muted">
                  {ltpError}
                </Text>
              ) : null}
            </form>
          </QuantCard>

          <section className="qa-stack">
            <QuantCard>
              <Heading as="h2" size="h4" className="qa-account-name">
                {copy.detail.reasoningHeading}
              </Heading>
              <Text className="qa-guide-text">{item.reasoning}</Text>
            </QuantCard>

            <QuantCard>
              <Heading as="h2" size="h4" className="qa-account-name">
                {copy.detail.invalidationHeading}
              </Heading>
              <Text className="qa-guide-text">
                {item.invalidationConditions}
              </Text>
            </QuantCard>
          </section>

          <section className="qa-stack">
            <h2 className="qa-section-title">{copy.detail.resourcesHeading}</h2>
            {item.resources.length > 0 ? (
              <div className="qa-grid-2">
                {item.resources.map((res) => (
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
                  {copy.detail.noResources}
                </Text>
              </QuantCard>
            )}
          </section>
        </>
      )}
    </>
  );
}
