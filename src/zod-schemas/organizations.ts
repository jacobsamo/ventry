import { zid } from "convex-helpers/server/zod4";
import * as z from "zod";
import { zodTable } from "./helpers";

/**
 * Organizations table - Individual businesses that use the platform
 * Can be standalone or managed by an agency
 */
export const organizationsTable = zodTable("organizations", {
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  agencyId: zid("agencies").optional().describe("If set, this org is managed by an agency"),
  transferredAt: z.number().optional().describe("Timestamp when org was transferred to agency"),
  stripeCustomerId: z.string().optional().describe("For direct billing (non-agency orgs)"),
  settings: z.object({
    timezone: z.string().default("America/New_York"),
    defaultCurrency: z.string().default("USD"),
    features: z.array(z.string()).default([]),
  }).default(() => ({
    timezone: "America/New_York",
    defaultCurrency: "USD",
    features: [],
  })),
});

export type Organization = z.infer<typeof organizationsTable.schema>;
export type InsertOrganization = z.infer<typeof organizationsTable.insertSchema>;
export type UpdateOrganization = z.infer<typeof organizationsTable.updateSchema>;
