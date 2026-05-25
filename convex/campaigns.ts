import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireOrgMember, requirePermission } from "./lib/auth";

export const list = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireOrgMember(ctx, organizationId);
    return await ctx.db
      .query("campaigns")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .order("desc")
      .collect();
  },
});

export const create = mutation({
  args: {
    organizationId: v.id("organizations"),
    name: v.string(),
    description: v.optional(v.string()),
    color: v.optional(v.string()),
    startDate: v.optional(v.string()),
    endDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requirePermission(ctx, args.organizationId, "posts:create");
    return await ctx.db.insert("campaigns", {
      organizationId: args.organizationId,
      name: args.name,
      description: args.description,
      color: args.color ?? "#6366f1",
      startDate: args.startDate,
      endDate: args.endDate,
      status: "active",
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    campaignId: v.id("campaigns"),
    name: v.optional(v.string()),
    status: v.optional(v.string()),
    color: v.optional(v.string()),
  },
  handler: async (ctx, { campaignId, name, status, color }) => {
    const campaign = await ctx.db.get(campaignId);
    if (!campaign) throw new Error("Campaign not found");
    await requirePermission(ctx, campaign.organizationId, "posts:create");
    await ctx.db.patch(campaignId, {
      name: name ?? campaign.name,
      status: status ?? campaign.status,
      color: color ?? campaign.color,
    });
  },
});

export const remove = mutation({
  args: { campaignId: v.id("campaigns") },
  handler: async (ctx, { campaignId }) => {
    const campaign = await ctx.db.get(campaignId);
    if (!campaign) throw new Error("Campaign not found");
    await requirePermission(ctx, campaign.organizationId, "posts:delete");
    await ctx.db.delete(campaignId);
  },
});
