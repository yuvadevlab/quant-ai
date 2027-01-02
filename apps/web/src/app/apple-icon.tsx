/* eslint-disable react-refresh/only-export-components */
/**
 * @file apps/web/src/app/apple-icon.tsx
 * @description Dynamic Apple Touch Icon for QuantAI.
 */

import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/**
 * Generates Apple Touch Icon for mobile home screens using the QuantAI Activity pulse mark with primary #4fbf96.
 */
export default function AppleIcon(): ImageResponse {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#071512",
        borderRadius: "36px",
        border: "2px solid rgba(79, 191, 150, 0.4)",
      }}
    >
      <svg
        width="108"
        height="108"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#4fbf96"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
      </svg>
    </div>,
    { ...size },
  );
}
