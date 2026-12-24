"use client";

/**
 * @file apps/web/src/features/predictions/components/PredictionLtpForm.tsx
 * @description Manual exact observed LTP entry form for replacing Black-76 estimates or tracking live movement.
 */

import { useState, type SyntheticEvent } from "react";
import { ApiRoute } from "@quant-ai/shared-types";
import {
  Checkbox,
  Heading,
  Label,
  QuantButton,
  QuantCard,
  QuantField,
  QuantInput,
  Text,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

export interface PredictionLtpFormProps<T> {
  readonly id: string;
  readonly apiBase: string;
  readonly onUpdated: (updated: T) => void;
}

export function PredictionLtpForm<T>({ id, apiBase, onUpdated }: PredictionLtpFormProps<T>) {
  const copy = UI_COPY.predictions.ltpForm;
  const [ltpValue, setLtpValue] = useState("");
  const [setAsEntry, setSetAsEntry] = useState(false);
  const [saving, setSaving] = useState(false);
  const [ltpFeedback, setLtpFeedback] = useState<string | null>(null);
  const [ltpError, setLtpError] = useState<string | null>(null);

  async function handleSaveLtp(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setLtpFeedback(null);
    setLtpError(null);

    const parsed = Number.parseFloat(ltpValue);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setLtpError(copy.errorInvalid);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${apiBase}${ApiRoute.PREDICTIONS}/${encodeURIComponent(id)}/ltp`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ltp: parsed, setAsEntry }),
      });
      if (!res.ok) {
        setLtpError(copy.errorSave);
        return;
      }
      const updated = (await res.json()) as T;
      onUpdated(updated);
      setLtpValue("");
      setLtpFeedback(copy.savedMessage);
    } catch {
      setLtpError(copy.errorSave);
    } finally {
      setSaving(false);
    }
  }

  return (
    <QuantCard>
      <form className="qa-stack" onSubmit={handleSaveLtp}>
        <div>
          <Heading as="h2" size="h4" className="qa-account-name">
            {copy.heading}
          </Heading>
          <Text variant="body-sm" color="muted">
            {copy.description}
          </Text>
        </div>
        <div className="qa-inline-form-row">
          <QuantField id="exact-ltp-input" label={copy.inputLabel}>
            <QuantInput
              id="exact-ltp-input"
              name="exact-ltp"
              autoComplete="off"
              type="number"
              step="0.01"
              min="0.01"
              placeholder={copy.inputPlaceholder}
              value={ltpValue}
              onChange={(event) => setLtpValue(event.target.value)}
              required
            />
          </QuantField>
          <QuantButton type="submit" disabled={saving}>
            {saving ? copy.savingLabel : copy.submitLabel}
          </QuantButton>
        </div>
        <div className="qa-checkbox-row">
          <Checkbox
            id="ltp-set-entry"
            className="qa-checkbox"
            checked={setAsEntry}
            onCheckedChange={(checked) => setSetAsEntry(checked === true)}
          />
          <Label htmlFor="ltp-set-entry">{copy.setAsEntryLabel}</Label>
        </div>
        {ltpFeedback ? <Text variant="body-sm">{ltpFeedback}</Text> : null}
        {ltpError ? (
          <Text variant="body-sm" color="muted" role="alert">
            {ltpError}
          </Text>
        ) : null}
      </form>
    </QuantCard>
  );
}
