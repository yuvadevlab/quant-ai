/**
 * @file apps/web/src/features/predictions/components/PredictionsPage.tsx
 * @description Predictions & live tracking view showing suggested entries, movement, and outcomes.
 */

import { DataFreshness, QuantBadgeVariant } from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantPageHeader,
  QuantTable,
  TableCell,
  TableRow,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { PREDICTIONS_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";

export function PredictionsPage() {
  const copy = UI_COPY.predictions;
  return (
    <>
      <QuantPageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        action={<PageGuideButton guide={PREDICTIONS_GUIDE} />}
      />

      <section className="qa-stack">
        <h2 className="qa-section-title">{copy.tableHeading}</h2>
        <QuantTable headers={copy.tableHeaders}>
          <TableRow>
            <TableCell colSpan={copy.tableHeaders.length}>
              <div className="qa-table-empty">
                <p className="qa-table-empty-title">{copy.emptyTitle}</p>
                <p className="qa-table-empty-desc">{copy.emptyDescription}</p>
                <QuantBadge variant={QuantBadgeVariant.ACCENT}>
                  {UI_COPY.freshness[DataFreshness.UNAVAILABLE]}
                </QuantBadge>
              </div>
            </TableCell>
          </TableRow>
        </QuantTable>
      </section>
    </>
  );
}
