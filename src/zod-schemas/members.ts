import { zid } from "convex-helpers/server/zod4";
import * as z from "zod";
import { zodTable } from "./helpers";

/**
 * Agency-level roles - Who can access which orgs
 */
export const agencyRoleSchema = z.enum([
  "agency_owner",      // Full control of agency, manages team, creates orgs
  "account_manager",   // Assigned to specific orgs, full control within them
  "agency_viewer",     // Read-only access to assigned orgs
]);

/**
 * Org-level roles - What users can do within an org
 */
export const orgRoleSchema = z.enum([
  "org_owner",   // Full control of org settings, bots, billing (if direct)
  "org_admin",   // Manages bots, channels, leads - no billing
  "org_member",  // Views assigned leads, responds to conversations
]);

/**
 * Org access entry - Links a member to an org with a specific role
 */
export const orgAccessSchema = z.object({
  orgId: zid("organizations"),
  role: orgRoleSchema,
});

/**
 * Members table - Links users to agencies or organizations with roles
 * A user can have multiple memberships (agency + individual orgs)
 */
export const membersTable = zodTable("members", {
  userId: zid("users"),

  // Agency membership (optional - user might only have direct org access)
  agencyId: zid("agencies").optional(),
  agencyRole: agencyRoleSchema.optional(),

  // Direct org membership (for non-agency users or org-specific access)
  orgId: zid("organizations").optional(),
  orgRole: orgRoleSchema.optional(),

  // For agency members: which orgs they can access
  orgAccess: z.array(orgAccessSchema).optional().describe("Agency member's org access list"),

  // Invitation tracking
  invitedBy: zid("users").optional(),
  invitedAt: z.number().optional(),
  joinedAt: z.number().optional(),
  status: z.enum(["pending", "active", "suspended"]).default("pending"),
});

export type AgencyRole = z.infer<typeof agencyRoleSchema>;
export type OrgRole = z.infer<typeof orgRoleSchema>;
export type OrgAccess = z.infer<typeof orgAccessSchema>;
export type Member = z.infer<typeof membersTable.schema>;
export type InsertMember = z.infer<typeof membersTable.insertSchema>;
export type UpdateMember = z.infer<typeof membersTable.updateSchema>;
