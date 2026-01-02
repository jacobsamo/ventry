import { zid } from "convex-helpers/server/zod4";
import * as z from "zod";
import { zodTable } from "./helpers";

/**
 * Channel types supported by the platform
 */
export const channelTypeSchema = z.enum([
  "phone",
  "sms",
  "whatsapp",
  "webchat",
  "facebook",
  "instagram",
]);

/**
 * Channel status
 */
export const channelStatusSchema = z.enum([
  "pending",
  "active",
  "error",
  "disconnected",
]);

/**
 * Channel-specific configuration
 */
export const channelConfigSchema = z.object({
  // Phone/SMS/WhatsApp
  phoneNumber: z.string().optional(),
  twilioSid: z.string().optional(),

  // Web chat widget
  widgetId: z.string().optional(),
  allowedDomains: z.array(z.string()).optional(),
  styling: z.object({
    primaryColor: z.string().default("#0066cc"),
    position: z.enum(["bottom-right", "bottom-left"]).default("bottom-right"),
  }).optional(),

  // Social integrations
  facebookPageId: z.string().optional(),
  instagramAccountId: z.string().optional(),
  whatsappBusinessAccountId: z.string().optional(),
});

/**
 * Channels table - Communication endpoints connected to bots
 */
export const channelsTable = zodTable("channels", {
  botId: zid("bots"),
  type: channelTypeSchema,
  status: channelStatusSchema.default("pending"),
  config: channelConfigSchema.default({}),
  externalId: z.string().optional().describe("External service ID (Twilio SID, etc.)"),
});

export type ChannelType = z.infer<typeof channelTypeSchema>;
export type ChannelStatus = z.infer<typeof channelStatusSchema>;
export type ChannelConfig = z.infer<typeof channelConfigSchema>;
export type Channel = z.infer<typeof channelsTable.schema>;
export type InsertChannel = z.infer<typeof channelsTable.insertSchema>;
export type UpdateChannel = z.infer<typeof channelsTable.updateSchema>;
