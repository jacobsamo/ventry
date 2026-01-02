import { zid } from "convex-helpers/server/zod4";
import * as z from "zod";
import { zodTable } from "./helpers";

/**
 * Lead status progression
 */
export const leadStatusSchema = z.enum([
  "new",
  "qualified",
  "contacted",
  "converted",
  "lost",
]);

/**
 * Lead priority levels
 */
export const leadPrioritySchema = z.enum([
  "hot",   // Score 80+, urgent, ready to buy
  "warm",  // Score 50-79, has need, flexible timeline
  "cold",  // Score <50, browsing, research phase
]);

/**
 * Lead source information
 */
export const leadSourceSchema = z.object({
  channel: z.string().describe("Channel type: phone, sms, webchat, etc."),
  channelId: zid("channels"),
  firstContactAt: z.number(),
  referrer: z.string().optional().describe("Website referrer for webchat"),
  campaignId: z.string().optional(),
});

/**
 * Leads table - Captured prospects from conversations
 */
export const leadsTable = zodTable("leads", {
  botId: zid("bots"),
  orgId: zid("organizations").describe("Denormalized for efficient filtering"),

  // Contact information
  name: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),

  // Qualification
  status: leadStatusSchema.default("new"),
  priority: leadPrioritySchema.default("cold"),
  qualificationScore: z.number().min(0).max(100).optional(),

  // Source tracking
  source: leadSourceSchema,

  // AI-generated insights
  aiSummary: z.string().optional().describe("AI summary of the lead's needs"),
  aiInsights: z.object({
    intent: z.string().optional(),
    urgency: z.string().optional(),
    problemDescription: z.string().optional(),
    estimatedValue: z.number().optional(),
  }).optional(),

  // Organization
  notes: z.string().optional(),
  tags: z.array(z.string()).default([]),
  callbackScheduledFor: z.number().optional(),
  assignedTo: zid("users").optional(),
});

export type LeadStatus = z.infer<typeof leadStatusSchema>;
export type LeadPriority = z.infer<typeof leadPrioritySchema>;
export type LeadSource = z.infer<typeof leadSourceSchema>;
export type Lead = z.infer<typeof leadsTable.schema>;
export type InsertLead = z.infer<typeof leadsTable.insertSchema>;
export type UpdateLead = z.infer<typeof leadsTable.updateSchema>;
