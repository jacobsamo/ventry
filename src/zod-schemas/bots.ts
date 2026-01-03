import { zid } from "convex-helpers/server/zod4";
import * as z from "zod";
import { zodTable } from "./helpers";

/**
 * Business hours schedule entry
 */
export const scheduleEntrySchema = z.object({
  day: z.number().min(0).max(6).describe("0-6, Sunday = 0"),
  start: z.string().regex(/^\d{2}:\d{2}$/).describe("HH:MM format"),
  end: z.string().regex(/^\d{2}:\d{2}$/).describe("HH:MM format"),
  enabled: z.boolean(),
});

/**
 * Business hours configuration
 */
export const businessHoursSchema = z.object({
  timezone: z.string().default("America/New_York"),
  schedule: z.array(scheduleEntrySchema).default([
    { day: 1, start: "09:00", end: "17:00", enabled: true },
    { day: 2, start: "09:00", end: "17:00", enabled: true },
    { day: 3, start: "09:00", end: "17:00", enabled: true },
    { day: 4, start: "09:00", end: "17:00", enabled: true },
    { day: 5, start: "09:00", end: "17:00", enabled: true },
    { day: 6, start: "09:00", end: "17:00", enabled: false },
    { day: 0, start: "09:00", end: "17:00", enabled: false },
  ]),
});

/**
 * After-hours behavior configuration
 */
export const afterHoursConfigSchema = z.object({
  transferNumber: z.string().optional().describe("Phone number for emergency transfer"),
  alternativeBotId: zid("bots").optional().describe("Different bot for after-hours"),
});

/**
 * Bot goals - what the bot should try to accomplish
 */
export const botGoalSchema = z.enum([
  "capture_contact",
  "understand_problem",
  "schedule_callback",
  "book_appointment",
  "provide_pricing",
  "answer_faqs",
  "transfer_to_human",
]);

/**
 * AI provider options
 */
export const aiProviderSchema = z.enum(["claude", "openai", "gemini"]);

/**
 * After-hours behavior options
 */
export const afterHoursBehaviorSchema = z.enum([
  "capture_lead",
  "emergency_transfer",
  "different_bot",
]);

/**
 * Bots table - AI-powered assistants configured per organization
 */
export const botsTable = zodTable("bots", {
  orgId: zid("organizations"),
  name: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["draft", "active", "paused"]).default("draft"),

  // AI personality and behavior
  personality: z.string().describe("How the bot should behave and speak"),
  openingMessage: z.string().describe("First message when conversation starts"),
  instructions: z.string().describe("Detailed instructions for the AI"),
  goals: z.array(botGoalSchema).default(["capture_contact", "understand_problem"]),

  // Business hours
  businessHours: businessHoursSchema.default(() => ({
    timezone: "America/New_York",
    schedule: [
      { day: 1, start: "09:00", end: "17:00", enabled: true },
      { day: 2, start: "09:00", end: "17:00", enabled: true },
      { day: 3, start: "09:00", end: "17:00", enabled: true },
      { day: 4, start: "09:00", end: "17:00", enabled: true },
      { day: 5, start: "09:00", end: "17:00", enabled: true },
      { day: 6, start: "09:00", end: "17:00", enabled: false },
      { day: 0, start: "09:00", end: "17:00", enabled: false },
    ],
  })),
  afterHoursBehavior: afterHoursBehaviorSchema.default("capture_lead"),
  afterHoursConfig: afterHoursConfigSchema.optional(),

  // RAG and AI settings
  ragEnabled: z.boolean().default(true),
  aiProvider: aiProviderSchema.default("claude"),
  aiModel: z.string().default("claude-3-sonnet-20240229"),
  temperature: z.number().min(0).max(1).default(0.7),
  maxTokens: z.number().default(1000),
});

export type ScheduleEntry = z.infer<typeof scheduleEntrySchema>;
export type BusinessHours = z.infer<typeof businessHoursSchema>;
export type AfterHoursConfig = z.infer<typeof afterHoursConfigSchema>;
export type BotGoal = z.infer<typeof botGoalSchema>;
export type AIProvider = z.infer<typeof aiProviderSchema>;
export type AfterHoursBehavior = z.infer<typeof afterHoursBehaviorSchema>;
export type Bot = z.infer<typeof botsTable.schema>;
export type InsertBot = z.infer<typeof botsTable.insertSchema>;
export type UpdateBot = z.infer<typeof botsTable.updateSchema>;
