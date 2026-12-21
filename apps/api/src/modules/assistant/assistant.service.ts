/**
 * @file apps/api/src/modules/assistant/assistant.service.ts
 * @description Resolves DevLab AI Studio Gateway configuration without duplicating provider management.
 */

import { Injectable } from "@nestjs/common";
import {
  AI_STUDIO_CONFIG,
  DEFAULT_SERVICE_URLS,
} from "@quant-ai/shared-types";

@Injectable()
export class AssistantService {
  getStatus() {
    const configured = Boolean(process.env[AI_STUDIO_CONFIG.APP_KEY_ENV]);
    const gatewayUrl = (
      process.env[AI_STUDIO_CONFIG.GATEWAY_URL_ENV] ??
      DEFAULT_SERVICE_URLS.AI_STUDIO_GATEWAY
    ).replace(/\/+$/, "");

    return {
      configured,
      gatewayUrl,
      streamEndpoint: `${gatewayUrl}${AI_STUDIO_CONFIG.STREAM_PATH}`,
      appSlug:
        process.env[AI_STUDIO_CONFIG.APP_SLUG_ENV] ??
        AI_STUDIO_CONFIG.DEFAULT_APP_SLUG,
      profileSlug:
        process.env[AI_STUDIO_CONFIG.PROFILE_SLUG_ENV] ??
        AI_STUDIO_CONFIG.DEFAULT_PROFILE_SLUG,
    };
  }

  listThreads() {
    return [];
  }
}
