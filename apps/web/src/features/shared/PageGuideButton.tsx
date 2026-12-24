"use client";

/**
 * @file apps/web/src/features/shared/PageGuideButton.tsx
 * @description Reusable trigger and modal displaying plain-English terminology for any page.
 */

import { useState } from "react";
import { QuantInfoButton, QuantInfoDialog } from "@quant-ai/ui";
import { GUIDE_CHROME_COPY, type PageGuideContent } from "@/lib/page-guides";

export interface PageGuideButtonProps {
  guide: PageGuideContent;
}

export function PageGuideButton({ guide }: PageGuideButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <QuantInfoButton label={GUIDE_CHROME_COPY.buttonLabel} onClick={() => setOpen(true)} />
      <QuantInfoDialog
        open={open}
        onClose={() => setOpen(false)}
        title={guide.title}
        description={guide.description}
        detailPrefix={GUIDE_CHROME_COPY.detailPrefix}
        examplePrefix={GUIDE_CHROME_COPY.examplePrefix}
        closeLabel={GUIDE_CHROME_COPY.closeLabel}
        footer={GUIDE_CHROME_COPY.footer}
        items={guide.items}
      />
    </>
  );
}
