"use client";

/**
 * @file apps/web/src/features/profile/components/ProfilePreferencesCard.tsx
 * @description Editable currency, exchange, horizon, and instrument preferences card for ProfilePage.
 */

import { CallHorizon, CurrencyCode, InstrumentFocus } from "@quant-ai/shared-types";
import {
  Heading,
  QuantButton,
  QuantCard,
  QuantField,
  QuantInput,
  QuantSelect,
  Text,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { ExchangeOption, type StoredPreferences } from "../profile.types";

export interface ProfilePreferencesCardProps {
  readonly prefs: StoredPreferences;
  readonly savedNotice: boolean;
  readonly onChange: (updater: (prev: StoredPreferences) => StoredPreferences) => void;
  readonly onSave: () => void;
}

export function ProfilePreferencesCard({
  prefs,
  savedNotice,
  onChange,
  onSave,
}: ProfilePreferencesCardProps) {
  const copy = UI_COPY.profile;

  return (
    <section className="qa-stack">
      <Heading as="h2" className="qa-section-title">
        {copy.preferencesHeading}
      </Heading>
      <QuantCard>
        <div className="qa-form-grid">
          <QuantField id="pref-currency" label={copy.currencyLabel}>
            <QuantSelect
              id="pref-currency"
              value={prefs.currency}
              onValueChange={(value) =>
                onChange((prev) => ({ ...prev, currency: value as CurrencyCode }))
              }
              options={[
                { value: CurrencyCode.INR, label: copy.currencyOptions.INR },
                { value: CurrencyCode.USD, label: copy.currencyOptions.USD },
              ]}
            />
          </QuantField>

          <QuantField id="pref-exchange" label={copy.exchangeLabel}>
            <QuantSelect
              id="pref-exchange"
              value={prefs.defaultExchange}
              onValueChange={(value) =>
                onChange((prev) => ({ ...prev, defaultExchange: value as ExchangeOption }))
              }
              options={[
                { value: ExchangeOption.NSE, label: copy.exchangeOptions.NSE },
                { value: ExchangeOption.BSE, label: copy.exchangeOptions.BSE },
              ]}
            />
          </QuantField>

          <QuantField id="pref-horizon" label={copy.horizonLabel}>
            <QuantSelect
              id="pref-horizon"
              value={prefs.defaultHorizon}
              onValueChange={(value) =>
                onChange((prev) => ({ ...prev, defaultHorizon: value as CallHorizon }))
              }
              options={[
                { value: CallHorizon.INTRADAY, label: copy.horizonOptions.INTRADAY },
                { value: CallHorizon.SWING, label: copy.horizonOptions.SWING },
                { value: CallHorizon.POSITIONAL, label: copy.horizonOptions.POSITIONAL },
                { value: CallHorizon.LONG_TERM, label: copy.horizonOptions.LONG_TERM },
              ]}
            />
          </QuantField>

          <QuantField id="pref-instrument" label={copy.instrumentLabel}>
            <QuantSelect
              id="pref-instrument"
              value={prefs.defaultInstrument}
              onValueChange={(value) =>
                onChange((prev) => ({ ...prev, defaultInstrument: value as InstrumentFocus }))
              }
              options={[
                { value: InstrumentFocus.EQUITY, label: copy.instrumentOptions.EQUITY },
                { value: InstrumentFocus.FUTURES, label: copy.instrumentOptions.FUTURES },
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
          <QuantButton onClick={onSave}>{copy.saveLabel}</QuantButton>
          {savedNotice ? (
            <Text variant="body-sm" color="muted">
              {copy.savedMessage}
            </Text>
          ) : null}
        </div>
      </QuantCard>
    </section>
  );
}
