import type { QueryCtx, MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";

/**
 * Get authenticated user from Convex auth context
 * Returns the user record if authenticated, null otherwise
 */
export async function getAuthenticatedUser(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;

  // The subject is the WorkOS user ID
  const workosUserId = identity.subject;

  const user = await ctx.db
    .query("users")
    .withIndex("by_workosUserId", (q) => q.eq("workosUserId", workosUserId))
    .first();

  return user;
}

/**
 * Require authenticated user - throws if not authenticated
 */
export async function requireAuth(ctx: QueryCtx | MutationCtx) {
  const user = await getAuthenticatedUser(ctx);
  if (!user) {
    throw new Error("Not authenticated");
  }
  return user;
}

/**
 * Check if user has access to an organization
 */
export async function verifyOrgAccess(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
  orgId: Id<"organizations">
): Promise<boolean> {
  // Check direct org membership
  const membership = await ctx.db
    .query("members")
    .withIndex("by_userId_orgId", (q) =>
      q.eq("userId", userId).eq("orgId", orgId)
    )
    .first();

  if (membership && membership.status === "active") {
    return true;
  }

  // Check agency membership with org access
  const agencyMemberships = await ctx.db
    .query("members")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .filter((q) => q.neq(q.field("agencyId"), undefined))
    .collect();

  for (const member of agencyMemberships) {
    if (member.status !== "active") continue;

    // Agency owners can access all orgs in their agency
    if (member.agencyRole === "agency_owner") {
      const org = await ctx.db.get(orgId);
      if (org?.agencyId === member.agencyId) {
        return true;
      }
    }

    // Check specific org access in orgAccess array
    if (member.orgAccess) {
      const access = member.orgAccess.find((a) => a.orgId === orgId);
      if (access) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Require org access - throws if user doesn't have access
 */
export async function requireOrgAccess(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
  orgId: Id<"organizations">
) {
  const hasAccess = await verifyOrgAccess(ctx, userId, orgId);
  if (!hasAccess) {
    throw new Error("Access denied to this organization");
  }
  return true;
}

/**
 * Get user's role in an organization
 */
export async function getOrgRole(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
  orgId: Id<"organizations">
): Promise<string | null> {
  // Check direct org membership first
  const membership = await ctx.db
    .query("members")
    .withIndex("by_userId_orgId", (q) =>
      q.eq("userId", userId).eq("orgId", orgId)
    )
    .first();

  if (membership && membership.status === "active" && membership.orgRole) {
    return membership.orgRole;
  }

  // Check agency membership
  const agencyMemberships = await ctx.db
    .query("members")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .filter((q) => q.neq(q.field("agencyId"), undefined))
    .collect();

  for (const member of agencyMemberships) {
    if (member.status !== "active") continue;

    // Agency owners have full access (equivalent to org_owner)
    if (member.agencyRole === "agency_owner") {
      const org = await ctx.db.get(orgId);
      if (org?.agencyId === member.agencyId) {
        return "org_owner";
      }
    }

    // Check orgAccess for specific role
    if (member.orgAccess) {
      const access = member.orgAccess.find((a) => a.orgId === orgId);
      if (access) {
        return access.role;
      }
    }
  }

  return null;
}

/**
 * Require specific org role(s) - throws if user doesn't have required role
 */
export async function requireOrgRole(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
  orgId: Id<"organizations">,
  allowedRoles: string[]
) {
  const role = await getOrgRole(ctx, userId, orgId);
  if (!role || !allowedRoles.includes(role)) {
    throw new Error("Insufficient permissions for this action");
  }
  return role;
}

/**
 * Check if user has agency access
 */
export async function verifyAgencyAccess(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
  agencyId: Id<"agencies">
): Promise<boolean> {
  const membership = await ctx.db
    .query("members")
    .withIndex("by_userId_agencyId", (q) =>
      q.eq("userId", userId).eq("agencyId", agencyId)
    )
    .first();

  return membership !== null && membership.status === "active";
}

/**
 * Get user's role in an agency
 */
export async function getAgencyRole(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
  agencyId: Id<"agencies">
): Promise<string | null> {
  const membership = await ctx.db
    .query("members")
    .withIndex("by_userId_agencyId", (q) =>
      q.eq("userId", userId).eq("agencyId", agencyId)
    )
    .first();

  if (membership && membership.status === "active") {
    return membership.agencyRole ?? null;
  }

  return null;
}
