import { internalQuery, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getIdentity, getUserByClerkId, requireUser } from "./lib/auth";

export const current = query({
  args: {},
  handler: async (ctx) => {
    const identity = await getIdentity(ctx);
    if (!identity) return null;
    const user = await getUserByClerkId(ctx, identity.subject);
    return user;
  },
});

/** Provision Convex user row from Clerk identity (call after sign-in). */
export const ensure = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const existing = await getUserByClerkId(ctx, identity.subject);
    if (existing) return existing._id;

    return await ctx.db.insert("users", {
      clerkId: identity.subject,
      email: identity.email ?? "",
      name: identity.name,
      avatarUrl: identity.pictureUrl,
      createdAt: Date.now(),
    });
  },
});

export const getByClerk = internalQuery({
  args: { clerkId: v.string() },
  handler: async (ctx, { clerkId }) => {
    return await ctx.db
      .query("users")
      .withIndex("by_clerk", (q) => q.eq("clerkId", clerkId))
      .unique();
  },
});

export const myOrganizations = query({
  args: {},
  handler: async (ctx) => {
    const { user } = await requireUser(ctx);
    const memberships = await ctx.db
      .query("organizationMembers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const orgs = await Promise.all(
      memberships.map(async (m) => {
        const org = await ctx.db.get(m.organizationId);
        return org ? { ...org, role: m.role, membershipId: m._id } : null;
      })
    );

    return orgs.filter(Boolean);
  },
});
