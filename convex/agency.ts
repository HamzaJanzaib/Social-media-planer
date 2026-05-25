import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireOrgMember, requireUser } from "./lib/auth";
import { writeAuditLog } from "./lib/audit";
import { randomSuffix, slugify } from "./lib/slug";
import { ROLES } from "./lib/rbac";

export const listClients = query({
  args: { agencyOrganizationId: v.id("organizations") },
  handler: async (ctx, { agencyOrganizationId }) => {
    await requireOrgMember(ctx, agencyOrganizationId);
    const agency = await ctx.db.get(agencyOrganizationId);
    if (!agency || agency.type !== "agency") {
      return [];
    }

    const clients = await ctx.db
      .query("organizations")
      .withIndex("by_parent", (q) =>
        q.eq("parentOrganizationId", agencyOrganizationId)
      )
      .collect();

    return clients;
  },
});

export const createClient = mutation({
  args: {
    agencyOrganizationId: v.id("organizations"),
    name: v.string(),
    industry: v.optional(v.string()),
    timezone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { user } = await requireOrgMember(ctx, args.agencyOrganizationId);
    const agency = await ctx.db.get(args.agencyOrganizationId);
    if (!agency || agency.type !== "agency") {
      throw new Error("Only agency workspaces can create client orgs");
    }

    const member = await ctx.db
      .query("organizationMembers")
      .withIndex("by_org_user", (q) =>
        q
          .eq("organizationId", args.agencyOrganizationId)
          .eq("userId", user._id)
      )
      .unique();

    if (
      !member ||
      (member.role !== ROLES.owner && member.role !== ROLES.admin)
    ) {
      throw new Error("Forbidden");
    }

    const now = Date.now();
    let slug = slugify(args.name);
    const existing = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (existing) slug = `${slug}-${randomSuffix()}`;

    const clientOrgId = await ctx.db.insert("organizations", {
      name: args.name,
      slug,
      type: "client",
      parentOrganizationId: args.agencyOrganizationId,
      industry: args.industry ?? agency.industry,
      timezone: args.timezone ?? agency.timezone,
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

    await ctx.db.insert("agencyClientAccess", {
      agencyOrganizationId: args.agencyOrganizationId,
      clientOrganizationId: clientOrgId,
      userId: user._id,
      role: ROLES.admin,
    });

    await ctx.db.insert("organizationMembers", {
      organizationId: clientOrgId,
      userId: user._id,
      role: ROLES.admin,
      status: "active",
      createdAt: now,
    });

    await writeAuditLog(ctx, {
      organizationId: args.agencyOrganizationId,
      actorUserId: user._id,
      action: "agency.client.create",
      resourceType: "organization",
      resourceId: clientOrgId,
    });

    return clientOrgId;
  },
});

export const clientAnalyticsRollup = query({
  args: { agencyOrganizationId: v.id("organizations") },
  handler: async (ctx, { agencyOrganizationId }) => {
    await requireOrgMember(ctx, agencyOrganizationId);
    const agency = await ctx.db.get(agencyOrganizationId);
    if (!agency || agency.type !== "agency") return [];

    const clients = await ctx.db
      .query("organizations")
      .withIndex("by_parent", (q) =>
        q.eq("parentOrganizationId", agencyOrganizationId)
      )
      .collect();

    const rollup = await Promise.all(
      clients.map(async (client) => {
        const daily = await ctx.db
          .query("analyticsDaily")
          .withIndex("by_org_date", (q) => q.eq("organizationId", client._id))
          .order("desc")
          .take(30);

        const totals = daily.reduce(
          (acc, row) => ({
            impressions: acc.impressions + row.impressions,
            engagements: acc.engagements + row.engagements,
            postsPublished: acc.postsPublished + row.postsPublished,
          }),
          { impressions: 0, engagements: 0, postsPublished: 0 }
        );

        const published = await ctx.db
          .query("posts")
          .withIndex("by_org_status", (q) =>
            q.eq("organizationId", client._id).eq("status", "published")
          )
          .collect();

        return {
          clientId: client._id,
          clientName: client.name,
          industry: client.industry,
          ...totals,
          publishedCount: published.length,
          engagementRate:
            totals.impressions > 0
              ? Math.round((totals.engagements / totals.impressions) * 1000) / 10
              : 0,
        };
      })
    );

    return rollup.sort((a, b) => b.impressions - a.impressions);
  },
});

export const convertToAgency = mutation({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    const { user, member } = await requireOrgMember(ctx, organizationId);
    if (member.role !== ROLES.owner) throw new Error("Only owner can convert");

    const org = await ctx.db.get(organizationId);
    if (!org || org.type !== "business") {
      throw new Error("Organization cannot be converted");
    }

    await ctx.db.patch(organizationId, {
      type: "agency",
      updatedAt: Date.now(),
    });

    await writeAuditLog(ctx, {
      organizationId,
      actorUserId: user._id,
      action: "agency.convert",
      resourceType: "organization",
      resourceId: organizationId,
    });
  },
});
