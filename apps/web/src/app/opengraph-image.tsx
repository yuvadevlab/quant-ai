/* eslint-disable react-refresh/only-export-components */
/**
 * @file apps/web/src/app/opengraph-image.tsx
 * @description Dynamic Open Graph social preview card for QuantAI.
 */

import { ImageResponse } from "next/og";
import { SEO_SITE_CONFIG } from "@/lib/seo.constants";

export const alt = `${SEO_SITE_CONFIG.NAME} — ${SEO_SITE_CONFIG.TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "72px",
        background: "linear-gradient(135deg, #090d16 0%, #0f172a 60%, #102a2a 100%)",
        color: "#f8fafc",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 22,
          fontWeight: 600,
          color: "#34d399",
          marginBottom: 20,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        Yuva DevLab Ecosystem
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 72,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          marginBottom: 20,
        }}
      >
        {SEO_SITE_CONFIG.NAME}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 34,
          fontWeight: 500,
          color: "#cbd5e1",
          maxWidth: 900,
          lineHeight: 1.3,
        }}
      >
        {SEO_SITE_CONFIG.TAGLINE}
      </div>
    </div>,
    { ...size },
  );
}
