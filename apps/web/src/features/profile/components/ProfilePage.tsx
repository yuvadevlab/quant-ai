"use client";

/**
 * @file apps/web/src/features/profile/components/ProfilePage.tsx
 * @description User profile, theme switcher, and editable market research preferences.
 */

import { useEffect, useState } from "react";
import { LogOut, Moon, Sun } from "lucide-react";
import {
  ApiRoute,
  CallHorizon,
  CurrencyCode,
  DEFAULT_SERVICE_URLS,
  InstrumentFocus,
  QuantBadgeVariant,
  StorageKey,
} from "@quant-ai/shared-types";
import {
  Avatar,
  AvatarFallback,
  Heading,
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantField,
  QuantInput,
  QuantPageHeader,
  QuantSelect,
  Text,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { PROFILE_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { ThemeMode, useAuth, useTheme } from "@/providers";

enum ExchangeOption {
  NSE = "NSE",
  BSE = "BSE",
}

interface StoredPreferences {
  readonly currency: CurrencyCode;
  readonly defaultExchange: ExchangeOption;
  readonly defaultHorizon: CallHorizon;
  readonly defaultInstrument: InstrumentFocus;
}

const DEFAULT_PREFERENCES: StoredPreferences = {
  currency: CurrencyCode.INR,
  defaultExchange: ExchangeOption.NSE,
  defaultHorizon: CallHorizon.SWING,
  defaultInstrument: InstrumentFocus.EQUITY,
};

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "Q"
  );
}

export function ProfilePage() {
  const copy = UI_COPY.profile;
  const { user, token, logout } = useAuth();
  const { mode, setMode } = useTheme();
  const [prefs, setPrefs] = useState<StoredPreferences>(DEFAULT_PREFERENCES);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(StorageKey.PREFERENCES);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Partial<StoredPreferences>;
      setPrefs({
        currency: parsed.currency ?? DEFAULT_PREFERENCES.currency,
        defaultExchange:
          parsed.defaultExchange ?? DEFAULT_PREFERENCES.defaultExchange,
        defaultHorizon:
          parsed.defaultHorizon ?? DEFAULT_PREFERENCES.defaultHorizon,
        defaultInstrument:
          parsed.defaultInstrument ?? DEFAULT_PREFERENCES.defaultInstrument,
      });
    } catch {
      // Fall back to defaults on malformed local storage
    }
  }, []);

  const handleSavePreferences = async () => {
    window.localStorage.setItem(StorageKey.PREFERENCES, JSON.stringify(prefs));
    if (token) {
      const apiBase = (
        process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API
      ).replace(/\/+$/, "");
      try {
        await fetch(`${apiBase}${ApiRoute.PROFILE_PREFERENCES}`, {
          method: "PATCH",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            theme: mode.toUpperCase(),
            currency: prefs.currency,
            defaultExchange: prefs.defaultExchange,
            defaultHorizon: prefs.defaultHorizon,
            defaultInstrument: prefs.defaultInstrument,
          }),
        });
      } catch {
        // Keep localStorage preference if API is temporarily unavailable
      }
    }
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const displayName = user?.name ?? copy.sidebarLabel;
  const displayEmail = user?.email ?? "";

  return (
    <>
      <QuantPageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        action={<PageGuideButton guide={PROFILE_GUIDE} />}
      />

      <section className="qa-stack">
        <h2 className="qa-section-title">{copy.accountHeading}</h2>
        <QuantCard>
          <div className="qa-account-head">
            <div className="qa-account-identity">
              <Avatar className="qa-account-avatar">
                <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
              </Avatar>
              <div className="qa-account-titles">
                <Heading as="h3" size="h4" className="qa-account-name">
                  {displayName}
                </Heading>
                {displayEmail ? (
                  <Text variant="body-sm" color="muted">
                    {displayEmail}
                  </Text>
                ) : null}
              </div>
            </div>
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>
              {copy.signedInBadge}
            </QuantBadge>
          </div>

          <div className="qa-row-actions">
            <QuantButton variant="outline" onClick={logout}>
              <LogOut size={14} aria-hidden="true" />
              <span>{copy.signOutLabel}</span>
            </QuantButton>
          </div>
        </QuantCard>
      </section>

      <section className="qa-stack">
        <h2 className="qa-section-title">{copy.appearanceHeading}</h2>
        <QuantCard>
          <div className="qa-account-titles">
            <Heading as="h3" size="h4" className="qa-account-name">
              {copy.appearanceLabel}
            </Heading>
            <Text variant="body-sm" color="muted">
              {copy.appearanceDescription}
            </Text>
          </div>
          <div className="qa-row-actions">
            <QuantButton
              variant={mode === ThemeMode.LIGHT ? "default" : "outline"}
              onClick={() => setMode(ThemeMode.LIGHT)}
            >
              <Sun size={14} aria-hidden="true" />
              <span>{copy.lightModeLabel}</span>
            </QuantButton>
            <QuantButton
              variant={mode === ThemeMode.DARK ? "default" : "outline"}
              onClick={() => setMode(ThemeMode.DARK)}
            >
              <Moon size={14} aria-hidden="true" />
              <span>{copy.darkModeLabel}</span>
            </QuantButton>
          </div>
        </QuantCard>
      </section>

      <section className="qa-stack">
        <h2 className="qa-section-title">{copy.preferencesHeading}</h2>
        <QuantCard>
          <div className="qa-form-grid">
            <QuantField id="pref-currency" label={copy.currencyLabel}>
              <QuantSelect
                id="pref-currency"
                value={prefs.currency}
                onValueChange={(value) =>
                  setPrefs((prev) => ({
                    ...prev,
                    currency: value as CurrencyCode,
                  }))
                }
                options={[
                  {
                    value: CurrencyCode.INR,
                    label: copy.currencyOptions.INR,
                  },
                  {
                    value: CurrencyCode.USD,
                    label: copy.currencyOptions.USD,
                  },
                ]}
              />
            </QuantField>

            <QuantField id="pref-exchange" label={copy.exchangeLabel}>
              <QuantSelect
                id="pref-exchange"
                value={prefs.defaultExchange}
                onValueChange={(value) =>
                  setPrefs((prev) => ({
                    ...prev,
                    defaultExchange: value as ExchangeOption,
                  }))
                }
                options={[
                  {
                    value: ExchangeOption.NSE,
                    label: copy.exchangeOptions.NSE,
                  },
                  {
                    value: ExchangeOption.BSE,
                    label: copy.exchangeOptions.BSE,
                  },
                ]}
              />
            </QuantField>

            <QuantField id="pref-horizon" label={copy.horizonLabel}>
              <QuantSelect
                id="pref-horizon"
                value={prefs.defaultHorizon}
                onValueChange={(value) =>
                  setPrefs((prev) => ({
                    ...prev,
                    defaultHorizon: value as CallHorizon,
                  }))
                }
                options={[
                  {
                    value: CallHorizon.INTRADAY,
                    label: copy.horizonOptions.INTRADAY,
                  },
                  {
                    value: CallHorizon.SWING,
                    label: copy.horizonOptions.SWING,
                  },
                  {
                    value: CallHorizon.POSITIONAL,
                    label: copy.horizonOptions.POSITIONAL,
                  },
                  {
                    value: CallHorizon.LONG_TERM,
                    label: copy.horizonOptions.LONG_TERM,
                  },
                ]}
              />
            </QuantField>

            <QuantField id="pref-instrument" label={copy.instrumentLabel}>
              <QuantSelect
                id="pref-instrument"
                value={prefs.defaultInstrument}
                onValueChange={(value) =>
                  setPrefs((prev) => ({
                    ...prev,
                    defaultInstrument: value as InstrumentFocus,
                  }))
                }
                options={[
                  {
                    value: InstrumentFocus.EQUITY,
                    label: copy.instrumentOptions.EQUITY,
                  },
                  {
                    value: InstrumentFocus.FUTURES,
                    label: copy.instrumentOptions.FUTURES,
                  },
                  {
                    value: InstrumentFocus.OPTIONS_CHAIN,
                    label: copy.instrumentOptions.OPTIONS_CHAIN,
                  },
                ]}
              />
            </QuantField>

            <QuantField id="pref-timezone" label={copy.timezoneLabel}>
              <QuantInput id="pref-timezone" value={copy.timezoneValue} disabled />
            </QuantField>
          </div>

          <div className="qa-row-actions">
            <QuantButton onClick={handleSavePreferences}>
              {copy.saveLabel}
            </QuantButton>
            {savedNotice ? (
              <Text variant="body-sm" color="muted">
                {copy.savedMessage}
              </Text>
            ) : null}
          </div>
        </QuantCard>
      </section>
    </>
  );
}
