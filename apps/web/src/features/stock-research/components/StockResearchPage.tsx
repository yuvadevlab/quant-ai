"use client";

/**
 * @file apps/web/src/features/stock-research/components/StockResearchPage.tsx
 * @description Authenticated personal watchlist workspace with explicit data coverage states.
 */

import { useCallback, useEffect, useMemo, useState, type SyntheticEvent } from "react";
import { Plus } from "lucide-react";
import { ApiRoute, DEFAULT_SERVICE_URLS, type WatchlistItemDto } from "@quant-ai/shared-types";
import {
  Heading,
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantEmptyState,
  QuantField,
  QuantInput,
  QuantNotice,
  QuantPageHeader,
  Text,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { useAuth } from "@/providers";
import { ResearchCoverageCard } from "./ResearchCoverageCard";
import { WatchlistItemRow } from "./WatchlistItemRow";

const COPY = UI_COPY.research;

function getApiBase(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(/\/+$/, "");
}

/** Renders and manages the signed-in user's personal research watchlist. */
export function StockResearchPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<readonly WatchlistItemDto[]>([]);
  const [query, setQuery] = useState("");
  const [symbol, setSymbol] = useState("");
  const [company, setCompany] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadWatchlist = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    setError(null);
    try {
      const response = await fetch(`${getApiBase()}${ApiRoute.RESEARCH}`, {
        headers: token ? { authorization: `Bearer ${token}` } : undefined,
      });
      if (!response.ok) {
        setError(COPY.errorLoad);
        setLoadError(true);
        return;
      }
      const data = (await response.json()) as WatchlistItemDto[];
      if (!Array.isArray(data)) throw new Error(COPY.errorLoad);
      setItems(data);
    } catch {
      setError(COPY.errorLoad);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadWatchlist();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadWatchlist]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return items;
    return items.filter((item) =>
      `${item.symbol} ${item.company}`.toLowerCase().includes(normalizedQuery),
    );
  }, [items, query]);

  const selectedItem =
    filteredItems.find((item) => item.id === selectedId) ?? filteredItems[0] ?? null;

  const handleAdd = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedSymbol = symbol.trim().toUpperCase();
    const normalizedCompany = company.trim();
    if (!normalizedSymbol || !normalizedCompany) {
      setError(COPY.errorInvalid);
      return;
    }

    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`${getApiBase()}${ApiRoute.RESEARCH}`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ symbol: normalizedSymbol, company: normalizedCompany }),
      });
      if (response.status === 409) {
        setError(COPY.errorDuplicate);
        return;
      }
      if (!response.ok) {
        setError(COPY.errorSave);
        return;
      }
      const item = (await response.json()) as WatchlistItemDto;
      setItems((current) => [item, ...current]);
      setSelectedId(item.id);
      setSymbol("");
      setCompany("");
      setNotice(COPY.saved);
    } catch {
      setError(COPY.errorSave);
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id: string) => {
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(
        `${getApiBase()}${ApiRoute.RESEARCH}/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: token ? { authorization: `Bearer ${token}` } : undefined,
        },
      );
      if (!response.ok) {
        setError(COPY.errorRemove);
        return;
      }
      setItems((current) => current.filter((item) => item.id !== id));
      if (selectedId === id) setSelectedId(null);
    } catch {
      setError(COPY.errorRemove);
    }
  };

  return (
    <>
      <QuantPageHeader eyebrow={COPY.eyebrow} title={COPY.title} subtitle={COPY.subtitle} />

      {error ? <QuantNotice message={error} role="alert" severity="error" /> : null}
      <QuantNotice message={COPY.detailDescription} severity="warning" />
      {notice ? (
        <Text variant="body-sm" color="muted" role="status">
          {notice}
        </Text>
      ) : null}

      <div className="qa-split-7-5">
        <section className="qa-stack">
          <QuantCard label={COPY.addHeading}>
            <form className="qa-research-add-form" onSubmit={handleAdd}>
              <QuantField id="research-symbol" label={COPY.symbolLabel}>
                <QuantInput
                  id="research-symbol"
                  name="symbol"
                  autoComplete="off"
                  spellCheck={false}
                  value={symbol}
                  placeholder={COPY.symbolPlaceholder}
                  onChange={(event) => setSymbol(event.target.value)}
                  maxLength={32}
                  required
                />
              </QuantField>
              <QuantField id="research-company" label={COPY.companyLabel}>
                <QuantInput
                  id="research-company"
                  name="company"
                  autoComplete="organization"
                  value={company}
                  placeholder={COPY.companyPlaceholder}
                  onChange={(event) => setCompany(event.target.value)}
                  maxLength={120}
                  required
                />
              </QuantField>
              <QuantButton type="submit" disabled={saving || !token}>
                <Plus size={15} aria-hidden="true" />
                {saving ? COPY.addingButton : COPY.addButton}
              </QuantButton>
            </form>
          </QuantCard>

          <div className="qa-account-head">
            <Heading as="h2" className="qa-section-title">
              {COPY.listHeading}
            </Heading>
            <QuantBadge>{items.length}</QuantBadge>
          </div>
          <QuantInput
            type="search"
            name="watchlist-search"
            autoComplete="off"
            aria-label={COPY.searchLabel}
            placeholder={COPY.searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          {loading ? (
            <QuantEmptyState title={COPY.loading} description={COPY.detailDescription} />
          ) : loadError ? null : filteredItems.length === 0 ? (
            <QuantEmptyState
              title={items.length > 0 ? COPY.emptySearchTitle : COPY.emptyTitle}
              description={items.length > 0 ? COPY.emptySearchDescription : COPY.emptyDescription}
            />
          ) : (
            <div className="qa-watchlist">
              {filteredItems.map((item) => (
                <WatchlistItemRow
                  key={item.id}
                  item={item}
                  selected={item.id === selectedItem?.id}
                  removeLabel={COPY.removeAriaLabel}
                  onSelect={setSelectedId}
                  onRemove={(id) => void handleRemove(id)}
                />
              ))}
            </div>
          )}
        </section>

        <ResearchCoverageCard item={selectedItem} />
      </div>
    </>
  );
}
