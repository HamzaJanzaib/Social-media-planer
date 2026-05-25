import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requirePermission, requireOrgMember } from "./lib/auth";

export const listRules = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireOrgMember(ctx, organizationId);
    return await ctx.db
      .query("automationRules")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();
  },
});

export const createRule = mutation({
  args: {
    organizationId: v.id("organizations"),
    name: v.string(),
    keywords: v.optional(v.array(v.string())),
    platforms: v.optional(v.array(v.string())),
    tag: v.optional(v.string()),
    autoReplyBody: v.optional(v.string()),
    createCrmContact: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requirePermission(ctx, args.organizationId, "automation:manage");

    const actions: Record<string, unknown> = {};
    if (args.tag) actions.tag = args.tag;
    if (args.autoReplyBody) {
      actions.autoReply = { templateBody: args.autoReplyBody };
    }
    if (args.createCrmContact) actions.createCrmContact = true;

    return await ctx.db.insert("automationRules", {
      organizationId: args.organizationId,
      name: args.name,
      trigger: "inbound_message",
      conditions: {
        keywords: args.keywords ?? [],
        platforms: args.platforms ?? [],
      },
      actions,
      isActive: true,
      createdAt: Date.now(),
    });
  },
});

export const toggleRule = mutation({
  args: { ruleId: v.id("automationRules"), isActive: v.boolean() },
  handler: async (ctx, { ruleId, isActive }) => {
    const rule = await ctx.db.get(ruleId);
    if (!rule) throw new Error("Rule not found");
    await requirePermission(ctx, rule.organizationId, "automation:manage");
    await ctx.db.patch(ruleId, { isActive });
  },
});

export const listTemplates = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireOrgMember(ctx, organizationId);
    return await ctx.db
      .query("replyTemplates")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();
  },
});

export const createTemplate = mutation({
  args: {
    organizationId: v.id("organizations"),
    name: v.string(),
    body: v.string(),
  },
  handler: async (ctx, args) => {
    await requirePermission(ctx, args.organizationId, "automation:manage");
    return await ctx.db.insert("replyTemplates", {
      organizationId: args.organizationId,
      name: args.name,
      body: args.body,
    });
  },
});
