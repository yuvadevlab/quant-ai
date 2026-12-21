/**
 * @file apps/api/src/modules/mcp/mcp.controller.ts
 * @description Read-only Streamable HTTP JSON-RPC 2.0 MCP endpoint for DevLab AI Studio Gateway.
 */

import { Body, Controller, Get, Post, UsePipes } from "@nestjs/common";
import { QuantMcpToolName } from "@quant-ai/shared-types";
import { mcpJsonRpcRequestSchema, type McpJsonRpcRequestInput } from "@quant-ai/validation";
import { ZodValidationPipe } from "../../common/zod-validation.pipe";
import { FreshnessService } from "../freshness/freshness.service";
import { MarketService } from "../market/market.service";
import { NewsService } from "../news/news.service";
import { PredictionsService } from "../predictions/predictions.service";

const READ_ONLY_TOOLS = [
  {
    name: QuantMcpToolName.GET_MARKET_OVERVIEW,
    description: "Returns benchmark index snapshots with explicit delayed/unavailable provenance.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: QuantMcpToolName.GET_SOURCE_FRESHNESS,
    description: "Returns configured public crawl source health, permissions, and freshness state.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: QuantMcpToolName.GET_RECENT_NEWS,
    description:
      "Returns deduplicated crawled news and regulatory headlines with correlated symbols.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: QuantMcpToolName.GET_PREDICTION_HISTORY,
    description: "Returns immutable published trading calls.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: QuantMcpToolName.GET_PERFORMANCE_METRICS,
    description: "Returns separated opportunity-level and simulated trade-level metrics.",
    inputSchema: { type: "object", properties: {} },
  },
] as const;

@Controller("mcp")
export class McpController {
  constructor(
    private readonly marketService: MarketService,
    private readonly freshnessService: FreshnessService,
    private readonly newsService: NewsService,
    private readonly predictionsService: PredictionsService,
  ) {}

  @Get("tools")
  listTools() {
    return {
      protocol: "streamable-http-json-rpc-2.0",
      tools: READ_ONLY_TOOLS,
    };
  }

  @Post()
  @UsePipes(new ZodValidationPipe(mcpJsonRpcRequestSchema))
  async handleRpc(@Body() body: McpJsonRpcRequestInput) {
    const id = body.id ?? null;

    if (body.method === "tools/list") {
      return { jsonrpc: "2.0", id, result: { tools: READ_ONLY_TOOLS } };
    }

    if (body.method === "tools/call") {
      const toolName = String(body.params?.name ?? "");
      let data: unknown;
      switch (toolName) {
        case QuantMcpToolName.GET_MARKET_OVERVIEW:
          data = await this.marketService.getOverview();
          break;
        case QuantMcpToolName.GET_SOURCE_FRESHNESS:
          data = this.freshnessService.listSources();
          break;
        case QuantMcpToolName.GET_RECENT_NEWS:
          data = await this.newsService.listNews();
          break;
        case QuantMcpToolName.GET_PREDICTION_HISTORY:
          data = this.predictionsService.listPredictions();
          break;
        case QuantMcpToolName.GET_PERFORMANCE_METRICS:
          data = this.predictionsService.getPerformanceSummary();
          break;
        default:
          return {
            jsonrpc: "2.0",
            id,
            error: { code: -32601, message: `Unknown tool: ${toolName}` },
          };
      }
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(data) }],
        },
      };
    }

    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Unsupported method: ${body.method}` },
    };
  }
}
