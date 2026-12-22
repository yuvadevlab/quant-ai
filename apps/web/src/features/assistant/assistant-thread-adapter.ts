/**
 * @file apps/web/src/features/assistant/assistant-thread-adapter.ts
 * @description Thread persistence adapter connecting AgentChat to QuantAI PostgreSQL research conversations.
 */

import { ApiRoute, CONTENT_TYPE_JSON, HttpHeaderKey } from "@quant-ai/shared-types";
import {
  AgentMessageRole,
  type AgentChatMessageItem,
  type AgentChatThread,
  type AgentPersistedMessageMetadata,
  type AgentThreadAdapter,
} from "@quant-ai/ui";

interface ApiThread {
  readonly id: string;
  readonly title: string;
  readonly updatedAt: string;
}

interface ApiMessage {
  readonly id: string;
  readonly role: string;
  readonly content: string;
  readonly studioRunId?: string | null;
  readonly createdAt: string;
}

interface ApiThreadDetail extends ApiThread {
  readonly messages: readonly ApiMessage[];
}

function toAgentRole(role: string): AgentMessageRole {
  const upper = role.toUpperCase();
  if (upper === "USER") return AgentMessageRole.USER;
  if (upper === "SYSTEM") return AgentMessageRole.SYSTEM;
  return AgentMessageRole.ASSISTANT;
}

export function createQuantThreadAdapter(
  apiBase: string,
  token?: string | null,
): AgentThreadAdapter {
  const baseUrl = apiBase.replace(/\/+$/, "");
  const headers = (): Record<string, string> => ({
    [HttpHeaderKey.CONTENT_TYPE]: CONTENT_TYPE_JSON,
    ...(token ? { [HttpHeaderKey.AUTHORIZATION]: `Bearer ${token}` } : {}),
  });

  const threadsUrl = `${baseUrl}${ApiRoute.ASSISTANT_THREADS}`;

  return {
    listThreads: async (): Promise<AgentChatThread[]> => {
      if (!token) return [];
      const res = await fetch(threadsUrl, { headers: headers() });
      if (!res.ok) return [];
      const rows = (await res.json()) as ApiThread[];
      return rows.map((t) => ({ id: t.id, title: t.title, updatedAt: t.updatedAt }));
    },

    loadThread: async (threadId: string): Promise<AgentChatMessageItem[]> => {
      if (!token) return [];
      const res = await fetch(`${threadsUrl}/${encodeURIComponent(threadId)}`, {
        headers: headers(),
      });
      if (!res.ok) return [];
      const detail = (await res.json()) as ApiThreadDetail;
      return (detail.messages ?? []).map((m) => ({
        id: m.id,
        role: toAgentRole(m.role),
        content: m.content,
        createdAt: m.createdAt,
        ...(m.studioRunId ? { runId: m.studioRunId } : {}),
      }));
    },

    createThread: async (title: string): Promise<AgentChatThread> => {
      const res = await fetch(threadsUrl, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ title }),
      });
      if (!res.ok) {
        throw new Error(`Failed to create conversation (${res.status})`);
      }
      const created = (await res.json()) as ApiThread;
      return { id: created.id, title: created.title, updatedAt: created.updatedAt };
    },

    saveMessage: async (
      threadId: string,
      message: {
        role: AgentMessageRole;
        content: string;
        metadata?: AgentPersistedMessageMetadata;
      },
    ): Promise<void> => {
      if (!token) return;
      await fetch(`${threadsUrl}/${encodeURIComponent(threadId)}/messages`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          role: message.role,
          content: message.content,
          studioRunId: message.metadata?.runId,
        }),
      });
    },

    deleteThread: async (threadId: string): Promise<void> => {
      if (!token) return;
      await fetch(`${threadsUrl}/${encodeURIComponent(threadId)}`, {
        method: "DELETE",
        headers: headers(),
      });
    },
  };
}
