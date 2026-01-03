import { v } from "convex/values";
import { zodMutation, zodQuery } from "./helpers";
import { z } from "zod";
import type { Id } from "./_generated/dataModel";

/**
 * List organizations the user has access to
 */
export const listByUser = zodQuery({
  args: {
    userId: z.string(),
  },
  handler: async (ctx, args) => {
    const userId = ctx.db.normalizeId("users", args.userId);
    if (!userId) return [];

    // Get all memberships for this user
    const memberships = await ctx.db
      .query("members")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .collect();

    const orgIds = new Set<Id<"organizations">>();

    for (const membership of memberships) {
      // Direct org membership
      if (membership.orgId) {
        orgIds.add(membership.orgId);
      }

      // Agency membership - get orgs in the agency or from orgAccess
      if (membership.agencyId) {
        if (membership.agencyRole === "agency_owner") {
          // Agency owners can access all orgs in the agency
          const agencyOrgs = await ctx.db
            .query("organizations")
            .withIndex("by_agencyId", (q) => q.eq("agencyId", membership.agencyId))
            .collect();
          for (const org of agencyOrgs) {
            orgIds.add(org._id);
          }
        } else if (membership.orgAccess) {
          // Other agency members have specific org access
          for (const access of membership.orgAccess) {
            orgIds.add(access.orgId);
          }
        }
      }
    }

    // Fetch all orgs
    const orgs = await Promise.all(
      Array.from(orgIds).map((id) => ctx.db.get(id))
    );

    return orgs.filter((org): org is NonNullable<typeof org> => org !== null);
  },
});

/**
 * Get organization by ID
 */
export const get = zodQuery({
  args: {
    id: z.string(),
  },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId("organizations", args.id);
    if (!id) return null;
    return await ctx.db.get(id);
  },
});

/**
 * Get organization by slug
 */
export const getBySlug = zodQuery({
  args: {
    slug: z.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
  },
});

/**
 * Create a new organization
 */
export const create = zodMutation({
  args: {
    name: z.string().min(1),
    slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
    ownerId: z.string(), // User who will own this org
  },
  handler: async (ctx, args) => {
    const ownerId = ctx.db.normalizeId("users", args.ownerId);
    if (!ownerId) throw new Error("Invalid owner ID");

    // Check if slug is unique
    const existing = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    if (existing) {
      throw new Error("Organization slug already exists");
    }

    // Create the organization
    const orgId = await ctx.db.insert("organizations", {
      name: args.name,
      slug: args.slug,
      settings: {
        timezone: "America/New_York",
        defaultCurrency: "USD",
        features: [],
      },
      updatedAt: new Date().toISOString(),
    });

    // Create member record for owner
    await ctx.db.insert("members", {
      userId: ownerId,
      orgId,
      orgRole: "org_owner",
      status: "active",
      joinedAt: Date.now(),
      updatedAt: new Date().toISOString(),
    });

    return orgId;
  },
});

/**
 * Update organization settings
 */
export const update = zodMutation({
  args: {
    id: z.string(),
    name: z.string().min(1).optional(),
    settings: z.object({
      timezone: z.string().optional(),
      defaultCurrency: z.string().optional(),
      features: z.array(z.string()).optional(),
    }).optional(),
  },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId("organizations", args.id);
    if (!id) throw new Error("Invalid organization ID");

    const org = await ctx.db.get(id);
    if (!org) throw new Error("Organization not found");

    const updates: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };

    if (args.name !== undefined) {
      updates.name = args.name;
    }

    if (args.settings !== undefined) {
      updates.settings = {
        ...org.settings,
        ...args.settings,
      };
    }

    await ctx.db.patch(id, updates);
    return id;
  },
});

/**
 * Check if a slug is available
 */
export const isSlugAvailable = zodQuery({
  args: {
    slug: z.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
    return !existing;
  },
});
