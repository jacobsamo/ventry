import { zid } from "convex-helpers/server/zod4";
import * as z from "zod";
import { zodTable } from "./helpers";

/**
 * Conversation status
 */
export const conversationStatusSchema = z.enum([
  "active",
  "completed",
  "transferred",
  "abandoned",
]);

/**
 * Conversations table - Interaction sessions between leads and bots
 */
export const conversationsTable = zodTable("conversations", {
  leadId: zid("leads"),
  channelId: zid("channels"),
  botId: zid("bots").describe("Denormalized for efficient filtering"),

  status: conversationStatusSchema.default("active"),
  startedAt: z.number(),
  endedAt: z.number().optional(),

  // Voice-specific fields
  externalCallId: z.string().optional().describe("Twilio call SID"),
  recordingUrl: z.string().url().optional(),
  duration: z.number().optional().describe("Duration in seconds"),

  // Transfer information
  transferredTo: z.string().optional().describe("Phone number if transferred"),
  transferReason: z.string().optional(),
});

/**
 * Message role
 */
export const messageRoleSchema = z.enum([
  "user",
  "assistant",
  "system",
]);

/**
 * Message metadata for AI insights
 */
export const messageMetadataSchema = z.object({
  aiModel: z.string().optional(),
  tokensUsed: z.number().optional(),
  retrievedChunks: z.array(zid("knowledgeChunks")).optional(),
  sentiment: z.enum(["positive", "neutral", "negative"]).optional(),
  intent: z.string().optional(),
  latencyMs: z.number().optional(),
});

/**
 * Messages table - Individual messages within conversations
 */
export const messagesTable = zodTable("messages", {
  conversationId: zid("conversations"),
  role: messageRoleSchema,
  content: z.string(),
  metadata: messageMetadataSchema.optional(),
});

export type ConversationStatus = z.infer<typeof conversationStatusSchema>;
export type Conversation = z.infer<typeof conversationsTable.schema>;
export type InsertConversation = z.infer<typeof conversationsTable.insertSchema>;
export type UpdateConversation = z.infer<typeof conversationsTable.updateSchema>;
export type MessageRole = z.infer<typeof messageRoleSchema>;
export type MessageMetadata = z.infer<typeof messageMetadataSchema>;
export type Message = z.infer<typeof messagesTable.schema>;
export type InsertMessage = z.infer<typeof messagesTable.insertSchema>;
export type UpdateMessage = z.infer<typeof messagesTable.updateSchema>;
