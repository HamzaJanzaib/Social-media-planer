import {
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { requireOrgMember, requirePermission } from "./lib/auth";

export const listSchedules = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireOrgMember(ctx, organizationId);
    return await ctx.db
      .query("scheduledReports")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();
  },
});

export const listSnapshots = query({
  args: {
    organizationId: v.id("organizations"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { organizationId, limit = 12 }) => {
    await requireOrgMember(ctx, organizationId);
    return await ctx.db
      .query("reportSnapshots")
      .withIndex("by_org_created", (q) => q.eq("organizationId", organizationId))
      .order("desc")
      .take(limit);
  },
});

export const upsertSchedule = mutation({
  args: {
    organizationId: v.id("organizations"),
    frequency: v.union(v.literal("weekly"), v.literal("monthly")),
    email: v.string(),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requirePermission(ctx, args.organizationId, "analytics:read");

    const existing = await ctx.db
      .query("scheduledReports")
      .withIndex("by_org", (q) => q.eq("organizationId", args.organizationId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        frequency: args.frequency,
        email: args.email,
        isActive: args.isActive,
      });
      return existing._id;
    }

    return await ctx.db.insert("scheduledReports", {
      organizationId: args.organizationId,
      frequency: args.frequency,
      email: args.email,
      isActive: args.isActive,
      createdAt: Date.now(),
    });
  },
});

export const generateSnapshot = internalMutation({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    const daily = await ctx.db
      .query("analyticsDaily")
      .withIndex("by_org_date", (q) => q.eq("organizationId", organizationId))
      .order("desc")
      .take(30);

    const impressions = daily.reduce((s, d) => s + d.impressions, 0);
    const engagements = daily.reduce((s, d) => s + d.engagements, 0);
    const postsPublished = daily.reduce((s, d) => s + d.postsPublished, 0);
    const engagementRate =
      impressions > 0 ? Math.round((engagements / impressions) * 10000) / 100 : 0;

    const periodEnd = daily[0]?.date ?? new Date().toISOString().slice(0, 10);
    const periodStart =
      daily[daily.length - 1]?.date ?? periodEnd;

    const snapshotId = await ctx.db.insert("reportSnapshots", {
      organizationId,
      periodStart,
      periodEnd,
      summary: {
        impressions,
        engagements,
        postsPublished,
        engagementRate,
      },
      createdAt: Date.now(),
    });

    return { snapshotId, summary: { impressions, engagements, postsPublished, engagementRate } };
  },
});

export const listDueSchedules = internalQuery({
  args: { frequency: v.union(v.literal("weekly"), v.literal("monthly")) },
  handler: async (ctx, { frequency }) => {
    const all = await ctx.db.query("scheduledReports").collect();
    const now = Date.now();
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    const monthMs = 30 * 24 * 60 * 60 * 1000;
    const interval = frequency === "weekly" ? weekMs : monthMs;

    return all.filter((s) => {
      if (!s.isActive || s.frequency !== frequency) return false;
      if (!s.lastSentAt) return true;
      return now - s.lastSentAt >= interval;
    });
  },
});

export const markScheduleSent = internalMutation({
  args: { scheduleId: v.id("scheduledReports") },
  handler: async (ctx, { scheduleId }) => {
    await ctx.db.patch(scheduleId, { lastSentAt: Date.now() });
  },
});

export const sendDueReports = internalAction({
  args: { frequency: v.union(v.literal("weekly"), v.literal("monthly")) },
  handler: async (ctx, { frequency }): Promise<{ sent: number }> => {
    const due = await ctx.runQuery(internal.reports.listDueSchedules, { frequency });

    for (const schedule of due) {
      const { summary } = await ctx.runMutation(internal.reports.generateSnapshot, {
        organizationId: schedule.organizationId,
      });

      await ctx.runMutation(internal.notifications.createInternal, {
        organizationId: schedule.organizationId,
        type: "report.ready",
        title: `${frequency === "weekly" ? "Weekly" : "Monthly"} analytics report`,
        body: `Impressions: ${summary.impressions.toLocaleString()}, engagements: ${summary.engagements.toLocaleString()}, rate: ${summary.engagementRate}%`,
        link: "/dashboard/analytics/reports",
      });

      console.log(
        `[report] ${frequency} report for org ${schedule.organizationId} → ${schedule.email}`,
        summary
      );

      await ctx.runMutation(internal.reports.markScheduleSent, {
        scheduleId: schedule._id,
      });
    }

    return { sent: due.length };
  },
});
