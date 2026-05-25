import {
  action,
  internalAction,
  internalMutation,
  mutation,
  query,
} from "./_generated/server";
import { v } from "convex/values";
import { api, internal } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { requirePermission, requireOrgMember } from "./lib/auth";
import { decryptToken, encryptToken } from "./lib/encrypt";

export const getGoogle = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireOrgMember(ctx, organizationId);
    return await ctx.db
      .query("integrationConnections")
      .withIndex("by_org_provider", (q) =>
        q.eq("organizationId", organizationId).eq("provider", "google")
      )
      .unique();
  },
});

export const connectGoogle = mutation({
  args: {
    organizationId: v.id("organizations"),
    accessToken: v.string(),
    refreshToken: v.optional(v.string()),
    spreadsheetId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "integrations:manage"
    );

    const existing = await ctx.db
      .query("integrationConnections")
      .withIndex("by_org_provider", (q) =>
        q.eq("organizationId", args.organizationId).eq("provider", "google")
      )
      .unique();

    const accessTokenEnc = await encryptToken(args.accessToken);
    const refreshTokenEnc = args.refreshToken
      ? await encryptToken(args.refreshToken)
      : undefined;

    const data = {
      organizationId: args.organizationId,
      provider: "google" as const,
      accessTokenEnc,
      refreshTokenEnc,
      metadata: { spreadsheetId: args.spreadsheetId },
      status: "active" as const,
      connectedBy: user._id,
      createdAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, data);
      return existing._id;
    }
    return await ctx.db.insert("integrationConnections", data);
  },
});

export const connectGoogleInternal = internalMutation({
  args: {
    organizationId: v.id("organizations"),
    accessToken: v.string(),
    refreshToken: v.optional(v.string()),
    connectedByClerkId: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk", (q) => q.eq("clerkId", args.connectedByClerkId))
      .unique();
    if (!user) throw new Error("User not found");

    const accessTokenEnc = await encryptToken(args.accessToken);
    const refreshTokenEnc = args.refreshToken
      ? await encryptToken(args.refreshToken)
      : undefined;

    const existing = await ctx.db
      .query("integrationConnections")
      .withIndex("by_org_provider", (q) =>
        q.eq("organizationId", args.organizationId).eq("provider", "google")
      )
      .unique();

    const data = {
      organizationId: args.organizationId,
      provider: "google" as const,
      accessTokenEnc,
      refreshTokenEnc,
      metadata: {},
      status: "active" as const,
      connectedBy: user._id,
      createdAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, data);
      return existing._id;
    }
    return await ctx.db.insert("integrationConnections", data);
  },
});

export const exportAnalyticsToSheet = action({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, args): Promise<{
    exported: boolean;
    rowCount: number;
    mode: string;
    csvPreview: string;
  }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const connection = await ctx.runQuery(api.integrations.getGoogle, {
      organizationId: args.organizationId,
    });

    const overview = await ctx.runQuery(api.analytics.overview, {
      organizationId: args.organizationId,
      days: 30,
    });

    if (!overview) throw new Error("No analytics data");

    const rows: string[][] = [
      ["Date", "Impressions", "Engagements", "Posts Published"],
      ...overview.daily.map((d: Doc<"analyticsDaily">) => [
        d.date,
        String(d.impressions),
        String(d.engagements),
        String(d.postsPublished),
      ]),
    ];

    if (connection?.accessTokenEnc && connection.metadata?.spreadsheetId) {
      const sheetId = connection.metadata.spreadsheetId as string;
      const token = await decryptToken(connection.accessTokenEnc);
      const range = "SocialOS!A1";
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`;

      await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ values: rows }),
      });
    }

    return {
      exported: true,
      rowCount: rows.length,
      mode: connection?.accessTokenEnc ? "google_sheets" : "local_only",
      csvPreview: rows.map((r) => r.join(",")).join("\n"),
    };
  },
});

export const importPostsFromSheet = action({
  args: {
    organizationId: v.id("organizations"),
    rows: v.array(
      v.object({
        body: v.string(),
        scheduledAt: v.optional(v.string()),
      })
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const user = await ctx.runQuery(internal.users.getByClerk, {
      clerkId: identity.subject,
    });
    if (!user) throw new Error("User not found");

    let created = 0;
    for (const row of args.rows) {
      if (!row.body.trim()) continue;
      await ctx.runMutation(internal.posts.createDraftForApi, {
        organizationId: args.organizationId,
        body: row.body.trim(),
        createdByUserId: user._id,
      });
      created++;
    }

    return { created };
  },
});

export const notifySlack = internalAction({
  args: {
    organizationId: v.id("organizations"),
    text: v.string(),
  },
  handler: async (ctx, args): Promise<{ sent: boolean }> => {
    const org = await ctx.runQuery(internal.billing.getOrgById, {
      organizationId: args.organizationId,
    });
    const webhookUrl = org?.settings.slackWebhookUrl;
    if (!webhookUrl) return { sent: false };

    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: args.text }),
    });

    return { sent: res.ok };
  },
});
