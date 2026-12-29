/* eslint-disable react-refresh/only-export-components */
/**
 * @file apps/web/src/app/apple-icon.tsx
 * @description Apple touch icon generated dynamically for QuantAI.
 */

import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 36,
        background: "linear-gradient(135deg, #0f172a 0%, #059669 100%)",
        color: "#f8fafc",
        fontSize: 92,
        fontWeight: 800,
        fontFamily: "sans-serif",
      }}
    >
      Q
    </div>,
    { ...size },
  );
}
