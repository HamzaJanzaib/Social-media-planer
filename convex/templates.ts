import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireOrgMember, requirePermission } from "./lib/auth";

export const list = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireOrgMember(ctx, organizationId);
    return await ctx.db
      .query("postTemplates")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .order("desc")
      .collect();
  },
});

export const create = mutation({
  args: {
    organizationId: v.id("organizations"),
    name: v.string(),
    body: v.string(),
    hashtags: v.optional(v.array(v.string())),
    platforms: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "posts:create"
    );

    return await ctx.db.insert("postTemplates", {
      organizationId: args.organizationId,
      name: args.name.trim(),
      body: args.body,
      hashtags: args.hashtags,
      platforms: args.platforms,
      createdBy: user._id,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { templateId: v.id("postTemplates") },
  handler: async (ctx, { templateId }) => {
    const template = await ctx.db.get(templateId);
    if (!template) throw new Error("Template not found");

    await requirePermission(ctx, template.organizationId, "posts:create");
    await ctx.db.delete(templateId);
  },
});

export const applyToDraft = mutation({
  args: {
    templateId: v.id("postTemplates"),
    organizationId: v.id("organizations"),
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "posts:create"
    );

    const template = await ctx.db.get(args.templateId);
    if (!template || template.organizationId !== args.organizationId) {
      throw new Error("Template not found");
    }

    const org = await ctx.db.get(args.organizationId);
    if (!org) throw new Error("Organization not found");

    const now = Date.now();
    return await ctx.db.insert("posts", {
      organizationId: args.organizationId,
      status: "draft",
      content: {
        body: template.body,
        hashtags: template.hashtags,
      },
      mediaAssetIds: [],
      timezone: org.timezone,
      createdBy: user._id,
      createdAt: now,
      updatedAt: now,
    });
  },
});
