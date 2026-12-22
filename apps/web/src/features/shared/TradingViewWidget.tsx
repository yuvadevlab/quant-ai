"use client";

/**
 * @file apps/web/src/features/shared/TradingViewWidget.tsx
 * @description Reusable official TradingView Advanced Chart widget container synced with active QuantAI theme.
 */

import { useEffect, useRef } from "react";
import { MARKET_SESSION_CONFIG } from "@quant-ai/shared-types";
import { useTheme } from "@/providers";

export interface TradingViewWidgetProps {
  readonly symbol: string;
  readonly interval?: string;
  readonly height?: number;
}

const TV_SCRIPT_URL =
  "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";

export function TradingViewWidget({
  symbol,
  interval = "5",
  height = 420,
}: TradingViewWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { mode } = useTheme();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.innerHTML = "";

    const widgetHost = document.createElement("div");
    widgetHost.className = "tradingview-widget-container__widget";
    container.appendChild(widgetHost);

    const script = document.createElement("script");
    script.src = TV_SCRIPT_URL;
    script.type = "text/javascript";
    script.async = true;
    script.text = JSON.stringify({
      autosize: true,
      symbol,
      interval,
      timezone: MARKET_SESSION_CONFIG.timezone,
      theme: mode,
      style: "1",
      locale: "in",
      allow_symbol_change: true,
      calendar: false,
      support_host: "https://www.tradingview.com",
    });
    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, [symbol, interval, mode]);

  return (
    <div
      ref={containerRef}
      className="qa-tv-widget tradingview-widget-container"
      style={{ height: `${height}px` }}
    />
  );
}
