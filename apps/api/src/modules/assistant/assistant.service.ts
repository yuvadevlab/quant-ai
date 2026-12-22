/**
 * @file apps/api/src/modules/assistant/assistant.service.ts
 * @description Resolves DevLab AI Studio Gateway configuration and orchestrates research conversation persistence.
 */

import { Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { ChatRole } from "@quant-ai/database";
import { AI_STUDIO_CONFIG, DEFAULT_SERVICE_URLS } from "@quant-ai/shared-types";
import { AuthService } from "../auth/auth.service";
import { ProfileRepository } from "../profile/profile.repository";
import { AssistantRepository } from "./assistant.repository";

const DEFAULT_THREAD_TITLE = "New research chat";
const MAX_TITLE_LENGTH = 80;

export interface SaveAssistantMessageInput {
  readonly role: string;
  readonly content: string;
  readonly studioRunId?: string;
}

function normalizeChatRole(role: string): ChatRole {
  const upper = role.trim().toUpperCase();
  if (upper === ChatRole.USER) return ChatRole.USER;
  if (upper === ChatRole.SYSTEM) return ChatRole.SYSTEM;
  return ChatRole.ASSISTANT;
}

function truncateTitle(raw: string): string {
  const cleaned = raw.replace(/\s+/g, " ").trim();
  if (!cleaned) return DEFAULT_THREAD_TITLE;
  return cleaned.length > MAX_TITLE_LENGTH ? `${cleaned.slice(0, MAX_TITLE_LENGTH - 1)}…` : cleaned;
}

@Injectable()
export class AssistantService {
  constructor(
    private readonly repository: AssistantRepository,
    private readonly authService: AuthService,
    private readonly profileRepository: ProfileRepository,
  ) {}

  getStatus() {
    const configured = Boolean(process.env[AI_STUDIO_CONFIG.APP_KEY_ENV]);
    const gatewayUrl = (
      process.env[AI_STUDIO_CONFIG.GATEWAY_URL_ENV] ?? DEFAULT_SERVICE_URLS.AI_STUDIO_GATEWAY
    ).replace(/\/+$/, "");

    return {
      configured,
      gatewayUrl,
      streamEndpoint: `${gatewayUrl}${AI_STUDIO_CONFIG.STREAM_PATH}`,
      appSlug: process.env[AI_STUDIO_CONFIG.APP_SLUG_ENV] ?? AI_STUDIO_CONFIG.DEFAULT_APP_SLUG,
      profileSlug:
        process.env[AI_STUDIO_CONFIG.PROFILE_SLUG_ENV] ?? AI_STUDIO_CONFIG.DEFAULT_PROFILE_SLUG,
    };
  }

  private async resolveUserId(authorization?: string): Promise<string> {
    const claims = this.authService.decodeBearerClaims(authorization);
    if (!claims.authenticated || !claims.user) {
      throw new UnauthorizedException("Valid Portal Bearer token required");
    }
    const user = await this.profileRepository.ensureUser({
      portalSub: claims.user.id || claims.user.email,
      email: claims.user.email,
      name: claims.user.name,
      role: claims.user.role,
    });
    return user.id;
  }

  async listThreads(authorization?: string) {
    const userId = await this.resolveUserId(authorization);
    return this.repository.findThreadsByUser(userId);
  }

  async getThread(authorization: string | undefined, threadId: string) {
    const userId = await this.resolveUserId(authorization);
    const thread = await this.repository.findThreadWithMessages(userId, threadId);
    if (!thread) {
      throw new NotFoundException("Research conversation not found");
    }
    return thread;
  }

  async createThread(authorization: string | undefined, title?: string) {
    const userId = await this.resolveUserId(authorization);
    return this.repository.createThread(userId, truncateTitle(title ?? DEFAULT_THREAD_TITLE));
  }

  async saveMessage(
    authorization: string | undefined,
    threadId: string,
    input: SaveAssistantMessageInput,
  ) {
    const userId = await this.resolveUserId(authorization);
    const thread = await this.repository.findThreadSummary(userId, threadId);
    if (!thread) {
      throw new NotFoundException("Research conversation not found");
    }

    const role = normalizeChatRole(input.role);
    const message = await this.repository.createMessage({
      threadId: thread.id,
      role,
      content: input.content,
      studioRunId: input.studioRunId ?? null,
    });

    const nextTitle =
      role === ChatRole.USER && thread.title === DEFAULT_THREAD_TITLE
        ? truncateTitle(input.content)
        : undefined;

    await this.repository.touchThread(thread.id, nextTitle);
    return message;
  }

  async deleteThread(authorization: string | undefined, threadId: string) {
    const userId = await this.resolveUserId(authorization);
    const existing = await this.repository.findThreadSummary(userId, threadId);
    if (!existing) {
      throw new NotFoundException("Research conversation not found");
    }
    await this.repository.deleteThread(threadId);
    return { deleted: true, id: threadId };
  }
}
