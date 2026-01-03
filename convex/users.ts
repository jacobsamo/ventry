import { v } from "convex/values";
import { zodMutation, zodQuery } from "./helpers";
import { z } from "zod";

/**
 * Get or create a user from WorkOS authentication
 * Called after successful WorkOS login to sync user to Convex
 */
export const getOrCreateFromWorkOS = zodMutation({
  args: {
    workosUserId: z.string(),
    email: z.string().email(),
    name: z.string(),
    avatarUrl: z.string().url().optional(),
  },
  handler: async (ctx, args) => {
    // Check if user already exists
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_workosUserId", (q) => q.eq("workosUserId", args.workosUserId))
      .first();

    if (existingUser) {
      // Update user info if changed
      if (
        existingUser.email !== args.email ||
        existingUser.name !== args.name ||
        existingUser.avatarUrl !== args.avatarUrl
      ) {
        await ctx.db.patch(existingUser._id, {
          email: args.email,
          name: args.name,
          avatarUrl: args.avatarUrl,
          updatedAt: new Date().toISOString(),
        });
      }
      return existingUser._id;
    }

    // Create new user
    const userId = await ctx.db.insert("users", {
      workosUserId: args.workosUserId,
      email: args.email,
      name: args.name,
      avatarUrl: args.avatarUrl,
      updatedAt: new Date().toISOString(),
    });

    return userId;
  },
});

/**
 * Get current user by WorkOS user ID
 */
export const getByWorkosId = zodQuery({
  args: {
    workosUserId: z.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_workosUserId", (q) => q.eq("workosUserId", args.workosUserId))
      .first();
  },
});

/**
 * Get user by ID
 */
export const get = zodQuery({
  args: {
    id: z.string(),
  },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId("users", args.id);
    if (!id) return null;
    return await ctx.db.get(id);
  },
});

/**
 * Update user profile
 */
export const updateProfile = zodMutation({
  args: {
    id: z.string(),
    name: z.string().optional(),
    avatarUrl: z.string().url().optional(),
  },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId("users", args.id);
    if (!id) throw new Error("Invalid user ID");

    const updates: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };

    if (args.name !== undefined) updates.name = args.name;
    if (args.avatarUrl !== undefined) updates.avatarUrl = args.avatarUrl;

    await ctx.db.patch(id, updates);
    return id;
  },
});
