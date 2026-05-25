import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireOrgMember, requirePermission } from "./lib/auth";
import { INDUSTRY_PLAYBOOKS } from "@socialos/shared";

export const list = query({
  args: {},
  handler: async () => INDUSTRY_PLAYBOOKS,
});

export const apply = mutation({
  args: {
    organizationId: v.id("organizations"),
    industry: v.string(),
  },
  handler: async (ctx, { organizationId, industry }) => {
    await requirePermission(ctx, organizationId, "integrations:manage");

    const playbook = INDUSTRY_PLAYBOOKS.find((p) => p.industry === industry);
    if (!playbook) throw new Error("Unknown industry playbook");

    const org = await ctx.db.get(organizationId);
    if (!org) throw new Error("Organization not found");

    await ctx.db.patch(organizationId, {
      industry,
      brandKit: {
        ...org.brandKit,
        voiceGuidelines: `Content pillars: ${playbook.contentPillars.join(", ")}. Cadence: ${playbook.suggestedCadence}.`,
      },
      updatedAt: Date.now(),
    });

    const existingTemplates = await ctx.db
      .query("replyTemplates")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();

    for (const t of playbook.replyTemplates) {
      const dup = existingTemplates.find((e) => e.name === t.name);
      if (dup) continue;
      await ctx.db.insert("replyTemplates", {
        organizationId,
        name: t.name,
        body: t.body,
        shortcut: `pb-${t.name.toLowerCase().replace(/\s/g, "-")}`,
      });
    }

    return { applied: playbook.label, templatesAdded: playbook.replyTemplates.length };
  },
});

export const applyInternal = internalMutation({
  args: {
    organizationId: v.id("organizations"),
    industry: v.string(),
  },
  handler: async (ctx, args) => {
    const playbook = INDUSTRY_PLAYBOOKS.find((p) => p.industry === args.industry);
    if (!playbook) return;

    const org = await ctx.db.get(args.organizationId);
    if (!org) return;

    await ctx.db.patch(args.organizationId, {
      industry: args.industry,
      brandKit: {
        ...org.brandKit,
        voiceGuidelines: `Content pillars: ${playbook.contentPillars.join(", ")}.`,
      },
      updatedAt: Date.now(),
    });
  },
});
