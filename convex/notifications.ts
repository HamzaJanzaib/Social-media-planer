import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireOrgMember } from "./lib/auth";

export const list = query({
  args: {
    organizationId: v.id("organizations"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { organizationId, limit = 30 }) => {
    const { user } = await requireOrgMember(ctx, organizationId);
    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_user_read", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(limit * 2);

    return rows
      .filter((n) => n.organizationId === organizationId)
      .slice(0, limit);
  },
});

export const unreadCount = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    const { user } = await requireOrgMember(ctx, organizationId);
    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_user_read", (q) => q.eq("userId", user._id).eq("read", false))
      .collect();
    return rows.filter((n) => n.organizationId === organizationId).length;
  },
});

export const markRead = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, { notificationId }) => {
    const n = await ctx.db.get(notificationId);
    if (!n) return;
    await requireOrgMember(ctx, n.organizationId);
    await ctx.db.patch(notificationId, { read: true });
  },
});

export const markAllRead = mutation({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    const { user } = await requireOrgMember(ctx, organizationId);
    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_user_read", (q) => q.eq("userId", user._id).eq("read", false))
      .collect();

    for (const n of rows) {
      if (n.organizationId === organizationId) {
        await ctx.db.patch(n._id, { read: true });
      }
    }
  },
});

/** Notify all active org members. */
export const createInternal = internalMutation({
  args: {
    organizationId: v.id("organizations"),
    type: v.string(),
    title: v.string(),
    body: v.string(),
    link: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const members = await ctx.db
      .query("organizationMembers")
      .withIndex("by_org", (q) => q.eq("organizationId", args.organizationId))
      .collect();

    const now = Date.now();
    for (const m of members) {
      if (m.status !== "active") continue;
      await ctx.db.insert("notifications", {
        userId: m.userId,
        organizationId: args.organizationId,
        type: args.type,
        title: args.title,
        body: args.body,
        link: args.link,
        read: false,
        createdAt: now,
      });
    }
  },
});
