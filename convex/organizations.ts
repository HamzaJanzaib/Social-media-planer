import { internalQuery, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { requireOrgMember, requireUser } from "./lib/auth";
import { writeAuditLog } from "./lib/audit";
import { randomSuffix, slugify } from "./lib/slug";
import { ROLES } from "./lib/rbac";

export const get = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireOrgMember(ctx, organizationId);
    return await ctx.db.get(organizationId);
  },
});

export const firstMember = internalQuery({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    return await ctx.db
      .query("organizationMembers")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .first();
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    timezone: v.optional(v.string()),
    industry: v.optional(v.string()),
    type: v.optional(
      v.union(v.literal("business"), v.literal("agency"), v.literal("client"))
    ),
  },
  handler: async (ctx, args) => {
    const { user } = await requireUser(ctx);
    const now = Date.now();
    let slug = slugify(args.name);
    const existing = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (existing) slug = `${slug}-${randomSuffix()}`;

    const organizationId = await ctx.db.insert("organizations", {
      name: args.name,
      slug,
      type: args.type ?? "business",
      industry: args.industry,
      timezone: args.timezone ?? "UTC",
      settings: {
        approvalRequired: true,
        aiAutoPublish: false,
        defaultLocale: "en",
        inboxSlaMinutes: 60,
        minAutoReplyConfidence: 0.85,
        hipaaMode: false,
      },
      planId: "starter",
      usage: { scheduledPostsThisMonth: 0, aiCreditsUsed: 0 },
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("organizationMembers", {
      organizationId,
      userId: user._id,
      role: ROLES.owner,
      status: "active",
      createdAt: now,
    });

    await writeAuditLog(ctx, {
      organizationId,
      actorUserId: user._id,
      action: "organization.create",
      resourceType: "organization",
      resourceId: organizationId,
    });

    if (args.industry) {
      await ctx.scheduler.runAfter(0, internal.playbooks.applyInternal, {
        organizationId,
        industry: args.industry,
      });
    }

    return organizationId;
  },
});

export const updateWhiteLabel = mutation({
  args: {
    organizationId: v.id("organizations"),
    logoUrl: v.optional(v.string()),
    primaryColor: v.optional(v.string()),
    customDomain: v.optional(v.string()),
    hideSocialOsBranding: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { user, member } = await requireOrgMember(ctx, args.organizationId);
    if (member.role !== ROLES.owner && member.role !== ROLES.admin) {
      throw new Error("Forbidden");
    }
    const org = await ctx.db.get(args.organizationId);
    if (!org) throw new Error("Organization not found");

    const rawDomain = args.customDomain ?? org.whiteLabel?.customDomain;
    const customDomain = rawDomain
      ? rawDomain
          .trim()
          .toLowerCase()
          .replace(/^https?:\/\//, "")
          .split("/")[0]
          .replace(/:\d+$/, "") || undefined
      : undefined;

    await ctx.db.patch(args.organizationId, {
      customDomain,
      whiteLabel: {
        logoUrl: args.logoUrl ?? org.whiteLabel?.logoUrl,
        primaryColor: args.primaryColor ?? org.whiteLabel?.primaryColor ?? "#6366f1",
        customDomain,
        hideSocialOsBranding:
          args.hideSocialOsBranding ?? org.whiteLabel?.hideSocialOsBranding ?? false,
      },
      updatedAt: Date.now(),
    });

    await writeAuditLog(ctx, {
      organizationId: args.organizationId,
      actorUserId: user._id,
      action: "organization.white_label",
      resourceType: "organization",
      resourceId: args.organizationId,
    });
  },
});

export const resolveByDomain = query({
  args: { domain: v.string() },
  handler: async (ctx, { domain }) => {
    const normalized = domain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .split("/")[0]
      .replace(/:\d+$/, "");

    const org = await ctx.db
      .query("organizations")
      .withIndex("by_custom_domain", (q) => q.eq("customDomain", normalized))
      .unique();

    if (!org) return null;

    return {
      organizationId: org._id,
      name: org.name,
      whiteLabel: org.whiteLabel,
    };
  },
});

export const resolveByDomainInternal = internalQuery({
  args: { domain: v.string() },
  handler: async (ctx, { domain }) => {
    const normalized = domain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .split("/")[0]
      .replace(/:\d+$/, "");

    return await ctx.db
      .query("organizations")
      .withIndex("by_custom_domain", (q) => q.eq("customDomain", normalized))
      .unique();
  },
});

export const updateCompliance = mutation({
  args: {
    organizationId: v.id("organizations"),
    hipaaMode: v.boolean(),
    slackWebhookUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { user, member } = await requireOrgMember(ctx, args.organizationId);
    if (member.role !== ROLES.owner) throw new Error("Only owner can change compliance");

    const org = await ctx.db.get(args.organizationId);
    if (!org) throw new Error("Organization not found");

    await ctx.db.patch(args.organizationId, {
      settings: {
        ...org.settings,
        hipaaMode: args.hipaaMode,
        slackWebhookUrl: args.slackWebhookUrl ?? org.settings.slackWebhookUrl,
      },
      updatedAt: Date.now(),
    });

    await writeAuditLog(ctx, {
      organizationId: args.organizationId,
      actorUserId: user._id,
      action: "organization.compliance",
      resourceType: "organization",
      resourceId: args.organizationId,
      metadata: { hipaaMode: args.hipaaMode },
    });
  },
});

export const updateSettings = mutation({
  args: {
    organizationId: v.id("organizations"),
    approvalRequired: v.optional(v.boolean()),
    timezone: v.optional(v.string()),
  },
  handler: async (ctx, { organizationId, approvalRequired, timezone }) => {
    const { user, member } = await requireOrgMember(ctx, organizationId);
    if (member.role !== ROLES.owner && member.role !== ROLES.admin) {
      throw new Error("Forbidden");
    }

    const org = await ctx.db.get(organizationId);
    if (!org) throw new Error("Organization not found");

    await ctx.db.patch(organizationId, {
      timezone: timezone ?? org.timezone,
      settings: {
        ...org.settings,
        approvalRequired:
          approvalRequired ?? org.settings.approvalRequired,
      },
      updatedAt: Date.now(),
    });

    await writeAuditLog(ctx, {
      organizationId,
      actorUserId: user._id,
      action: "organization.update_settings",
      resourceType: "organization",
      resourceId: organizationId,
    });
  },
});
