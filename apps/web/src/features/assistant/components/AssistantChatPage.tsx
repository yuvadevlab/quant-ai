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
  AgentChatSlot,
  AgentStreamViewMode,
  QuantBadge,
  QuantNotice,
  QuantPageHeader,
  type AgentChatFeaturesConfig,
  type AgentChatTransportConfig,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { ASSISTANT_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { useLiveStatus } from "@/lib/use-live-status";
import { useAuth } from "@/providers";
import { createQuantThreadAdapter } from "../assistant-thread-adapter";

const ASSISTANT_CHAT_FEATURES: AgentChatFeaturesConfig = {
  streamViewMode: AgentStreamViewMode.COMPACT,
  showReasoning: true,
  showTimeline: true,
  showToolDetails: true,
  showUsage: true,
  showLiveTokens: true,
  showFinalUsage: false,
  showCost: false,
  showContextInspector: false,
  showFollowUps: true,
  allowParamEdit: true,
  allowBackgroundRecovery: true,
  showDiagnostics: false,
};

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
    : status.aiStatusAvailable
      ? copy.gatewayUnconfiguredBadge
      : copy.gatewayStatusUnavailableBadge;

  const noticeText =
    status.apiReachable && !status.aiStatusAvailable
      ? copy.gatewayStatusUnavailableNotice
      : status.apiReachable && !status.aiConfigured
        ? copy.gatewayUnconfiguredNotice
        : null;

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
          severity="warning"
          trailing={<QuantBadge variant={QuantBadgeVariant.WARNING}>{badgeLabel}</QuantBadge>}
        />
      ) : null}

      <div className="qa-chat-frame qa-assistant-chat-frame">
        <AgentChat
          transport={transport}
          threadAdapter={threadAdapter}
          layout={AgentChatLayout.EMBEDDED}
          showSidebar
          defaultSidebarOpen={false}
          showTraceInspector
          features={ASSISTANT_CHAT_FEATURES}
          classNames={{ [AgentChatSlot.ROOT]: "qa-assistant-chat-root" }}
          copy={{
            streamErrorFallback: copy.streamErrorFallback,
            retryLabel: copy.retryLabel,
          }}
          starterPrompts={[...copy.starterPrompts]}
        />
      </div>
    </>
  );
}
