/**
 * @file apps/api/src/modules/assistant/assistant.repository.ts
 * @description Persists AI research assistant threads and messages in PostgreSQL via Prisma.
 */

import { Injectable } from "@nestjs/common";
import { ChatRole } from "@quant-ai/database";
import { PrismaService } from "../../common/prisma.service";

export interface ThreadRecord {
  readonly id: string;
  readonly title: string;
  readonly studioConversationId: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ThreadSummaryRecord {
  readonly id: string;
  readonly title: string;
}

export interface MessageRecord {
  readonly id: string;
  readonly role: ChatRole;
  readonly content: string;
  readonly studioRunId: string | null;
  readonly createdAt: Date;
}

export interface ThreadWithMessagesRecord extends ThreadRecord {
  readonly messages: MessageRecord[];
}

const THREAD_PUBLIC_SELECT = {
  id: true,
  title: true,
  studioConversationId: true,
  createdAt: true,
  updatedAt: true,
} as const;

const MESSAGE_PUBLIC_SELECT = {
  id: true,
  role: true,
  content: true,
  studioRunId: true,
  createdAt: true,
} as const;

@Injectable()
export class AssistantRepository {
  constructor(private readonly prisma: PrismaService) {}

  findThreadsByUser(userId: string): Promise<ThreadRecord[]> {
    return this.prisma.aiResearchThread.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      select: THREAD_PUBLIC_SELECT,
    });
  }

  findThreadWithMessages(
    userId: string,
    threadId: string,
  ): Promise<ThreadWithMessagesRecord | null> {
    return this.prisma.aiResearchThread.findFirst({
      where: { id: threadId, userId },
      select: {
        ...THREAD_PUBLIC_SELECT,
        messages: {
          orderBy: { createdAt: "asc" },
          select: MESSAGE_PUBLIC_SELECT,
        },
      },
    });
  }

  findThreadSummary(userId: string, threadId: string): Promise<ThreadSummaryRecord | null> {
    return this.prisma.aiResearchThread.findFirst({
      where: { id: threadId, userId },
      select: { id: true, title: true },
    });
  }

  createThread(userId: string, title: string): Promise<ThreadRecord> {
    return this.prisma.aiResearchThread.create({
      data: { userId, title },
      select: THREAD_PUBLIC_SELECT,
    });
  }

  createMessage(input: {
    readonly threadId: string;
    readonly role: ChatRole;
    readonly content: string;
    readonly studioRunId?: string | null;
  }): Promise<MessageRecord> {
    return this.prisma.aiResearchMessage.create({
      data: {
        threadId: input.threadId,
        role: input.role,
        content: input.content,
        studioRunId: input.studioRunId ?? null,
      },
      select: MESSAGE_PUBLIC_SELECT,
    });
  }

  async touchThread(threadId: string, title?: string): Promise<void> {
    await this.prisma.aiResearchThread.update({
      where: { id: threadId },
      data: {
        updatedAt: new Date(),
        ...(title ? { title } : {}),
      },
    });
  }

  async deleteThread(threadId: string): Promise<void> {
    await this.prisma.aiResearchThread.delete({ where: { id: threadId } });
  }
}
