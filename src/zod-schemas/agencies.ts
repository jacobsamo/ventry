import { zid } from "convex-helpers/server/zod4";
import * as z from "zod";
import { zodTable } from "./helpers";

/**
 * Agencies table - Top-level entity that manages multiple organizations
 */
export const agenciesTable = zodTable("agencies", {
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  ssoEnabled: z.boolean().default(false),
  directorySyncId: z.string().optional().describe("WorkOS directory sync ID"),
  stripeCustomerId: z.string().optional(),
  stripeConnectId: z.string().optional().describe("Stripe Connect account for receiving payments"),
  settings: z.object({
    timezone: z.string().default("America/New_York"),
    defaultCurrency: z.string().default("USD"),
  }).default(() => ({
    timezone: "America/New_York",
    defaultCurrency: "USD",
  })),
});

export type Agency = z.infer<typeof agenciesTable.schema>;
export type InsertAgency = z.infer<typeof agenciesTable.insertSchema>;
export type UpdateAgency = z.infer<typeof agenciesTable.updateSchema>;
