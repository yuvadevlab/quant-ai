"use client";

/**
 * @file apps/web/src/features/assistant/components/AssistantChatPage.tsx
 * @description AI Research Assistant powered by @yuva-devlab/agent-ui and DevLab AI Studio Gateway.
 */

import { useMemo } from "react";
import {
  AI_STUDIO_CONFIG,
  ApiRoute,
  DEFAULT_SERVICE_URLS,
  QuantBadgeVariant,
} from "@quant-ai/shared-types";
import {
  AgentChat,
  AgentChatLayout,
  QuantBadge,
  QuantNotice,
  QuantPageHeader,
  type AgentChatTransportConfig,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { ASSISTANT_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { useLiveStatus } from "@/lib/use-live-status";
import { useAuth } from "@/providers";
import { createQuantThreadAdapter } from "../assistant-thread-adapter";

export function AssistantChatPage() {
  const copy = UI_COPY.modules.assistant;
  const { token } = useAuth();
  const status = useLiveStatus();

  const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(/\/+$/, "");

  const transport = useMemo<AgentChatTransportConfig>(() => {
    return {
      streamUrl: `${apiBase}${ApiRoute.ASSISTANT_CHAT}`,
      appSlug: AI_STUDIO_CONFIG.DEFAULT_APP_SLUG,
      profileSlug: AI_STUDIO_CONFIG.DEFAULT_PROFILE_SLUG,
      headers: token ? { authorization: `Bearer ${token}` } : undefined,
      buildBody: ({ prompt, threadId, modelId }) => ({
        message: prompt,
        threadId,
        modelId,
      }),
    };
  }, [apiBase, token]);

  const threadAdapter = useMemo(() => createQuantThreadAdapter(apiBase, token), [apiBase, token]);

  const badgeLabel = status.aiConfigured
    ? copy.gatewayReadyBadge
    : status.apiReachable
      ? copy.gatewayUnconfiguredBadge
      : copy.gatewayOfflineBadge;

  const noticeText = status.aiConfigured
    ? null
    : status.apiReachable
      ? copy.gatewayUnconfiguredNotice
      : copy.gatewayOfflineNotice;

  return (
    <>
      <QuantPageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        action={<PageGuideButton guide={ASSISTANT_GUIDE} />}
      />

      {noticeText ? (
        <QuantNotice
          message={noticeText}
          trailing={<QuantBadge variant={QuantBadgeVariant.ACCENT}>{badgeLabel}</QuantBadge>}
        />
      ) : null}

      <div className="qa-chat-frame">
        <AgentChat
          transport={transport}
          threadAdapter={threadAdapter}
          layout={AgentChatLayout.FULL}
          showSidebar
          defaultSidebarOpen
          showTraceInspector={false}
          starterPrompts={[...copy.starterPrompts]}
        />
      </div>
    </>
  );
}
