/**
 * @file apps/web/src/app/prediction-tracker/[id]/page.tsx
 * @description Dynamic route rendering a single prediction's detail report and linked resources.
 */

import { PredictionDetailPage } from "@/features/predictions";

export default async function PredictionTrackerDetailRoute({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>;
}) {
  const { id } = await params;
  return <PredictionDetailPage id={id} />;
}
