/**
 * @file apps/api/src/modules/mcp/mcp.controller.ts
 * @description Read-only MCP tool catalog for DevLab AI Studio Gateway integration.
 */

import { Controller, Get } from "@nestjs/common";

/** Declares deterministic read-only quant tools exposed to devlab-ai-studio Gateway. */
@Controller("mcp")
export class McpController {
  @Get("tools")
  listTools() {
    return {
      protocol: "streamable-http-json-rpc-2.0",
      tools: [
        { name: "get_market_overview", readOnly: true },
        { name: "get_quote_snapshot", readOnly: true },
        { name: "get_option_analytics", readOnly: true },
        { name: "get_structure_read", readOnly: true },
        { name: "get_news_digest", readOnly: true },
        { name: "get_prediction_history", readOnly: true },
        { name: "get_performance_metrics", readOnly: true },
      ],
    };
  }
}
