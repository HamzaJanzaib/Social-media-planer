import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requirePermission, requireOrgMember } from "./lib/auth";
import { writeAuditLog } from "./lib/audit";
import { encryptToken } from "./lib/encrypt";

const platformValidator = v.union(
  v.literal("instagram"),
  v.literal("facebook"),
  v.literal("linkedin"),
  v.literal("x"),
  v.literal("tiktok"),
  v.literal("youtube")
);

export const list = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireOrgMember(ctx, organizationId);
    return await ctx.db
      .query("socialAccounts")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();
  },
});

/** Connect account after OAuth callback (or demo connect). */
export const connect = mutation({
  args: {
    organizationId: v.id("organizations"),
    platform: platformValidator,
    externalAccountId: v.string(),
    displayName: v.string(),
    username: v.optional(v.string()),
    accessToken: v.string(),
    refreshToken: v.optional(v.string()),
    tokenExpiresAt: v.optional(v.number()),
    profileImageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "integrations:manage"
    );

    const existing = await ctx.db
      .query("socialAccounts")
      .withIndex("by_org_platform", (q) =>
        q.eq("organizationId", args.organizationId).eq("platform", args.platform)
      )
      .first();

    const accessTokenEnc = await encryptToken(args.accessToken);
    const refreshTokenEnc = args.refreshToken
      ? await encryptToken(args.refreshToken)
      : undefined;

    const payload = {
      organizationId: args.organizationId,
      platform: args.platform,
      externalAccountId: args.externalAccountId,
      displayName: args.displayName,
      username: args.username,
      profileImageUrl: args.profileImageUrl,
      accessTokenEnc,
      refreshTokenEnc,
      tokenExpiresAt: args.tokenExpiresAt,
      scopes: ["publish", "read"],
      status: "active" as const,
      connectedBy: user._id,
      createdAt: Date.now(),
    };

    let accountId;
    if (existing) {
      await ctx.db.patch(existing._id, {
        ...payload,
        status: "active",
      });
      accountId = existing._id;
    } else {
      accountId = await ctx.db.insert("socialAccounts", payload);
    }

    await writeAuditLog(ctx, {
      organizationId: args.organizationId,
      actorUserId: user._id,
      action: "social.connect",
      resourceType: "socialAccount",
      resourceId: accountId,
      metadata: { platform: args.platform },
    });

    return accountId;
  },
});

export const disconnect = mutation({
  args: { socialAccountId: v.id("socialAccounts") },
  handler: async (ctx, { socialAccountId }) => {
    const account = await ctx.db.get(socialAccountId);
    if (!account) throw new Error("Account not found");

    const { user } = await requirePermission(
      ctx,
      account.organizationId,
      "integrations:manage"
    );

    await ctx.db.patch(socialAccountId, { status: "revoked" });

    await writeAuditLog(ctx, {
      organizationId: account.organizationId,
      actorUserId: user._id,
      action: "social.disconnect",
      resourceType: "socialAccount",
      resourceId: socialAccountId,
    });
  },
});

export const connectInternal = internalMutation({
  args: {
    organizationId: v.id("organizations"),
    platform: platformValidator,
    externalAccountId: v.string(),
    displayName: v.string(),
    username: v.optional(v.string()),
    accessToken: v.string(),
    refreshToken: v.optional(v.string()),
    tokenExpiresAt: v.optional(v.number()),
    profileImageUrl: v.optional(v.string()),
    connectedByClerkId: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk", (q) => q.eq("clerkId", args.connectedByClerkId))
      .unique();
    if (!user) throw new Error("User not found");

    const existing = await ctx.db
      .query("socialAccounts")
      .withIndex("by_org_platform", (q) =>
        q.eq("organizationId", args.organizationId).eq("platform", args.platform)
      )
      .first();

    const accessTokenEnc = await encryptToken(args.accessToken);
    const refreshTokenEnc = args.refreshToken
      ? await encryptToken(args.refreshToken)
      : undefined;

    const payload = {
      organizationId: args.organizationId,
      platform: args.platform,
      externalAccountId: args.externalAccountId,
      displayName: args.displayName,
      username: args.username,
      profileImageUrl: args.profileImageUrl,
      accessTokenEnc,
      refreshTokenEnc,
      tokenExpiresAt: args.tokenExpiresAt,
      scopes: ["publish", "read"],
      status: "active" as const,
      connectedBy: user._id,
      createdAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return existing._id;
    }
    return await ctx.db.insert("socialAccounts", payload);
  },
});

/** Demo connect without OAuth (development). */
export const connectDemo = mutation({
  args: {
    organizationId: v.id("organizations"),
    platform: platformValidator,
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "integrations:manage"
    );

    const names: Record<string, string> = {
      instagram: "Demo Instagram",
      facebook: "Demo Facebook Page",
      linkedin: "Demo LinkedIn",
      x: "Demo X Account",
      tiktok: "Demo TikTok",
      youtube: "Demo YouTube",
    };

    const existing = await ctx.db
      .query("socialAccounts")
      .withIndex("by_org_platform", (q) =>
        q.eq("organizationId", args.organizationId).eq("platform", args.platform)
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { status: "active" });
      return existing._id;
    }

    return await ctx.db.insert("socialAccounts", {
      organizationId: args.organizationId,
      platform: args.platform,
      externalAccountId: `demo_${args.platform}_${Date.now()}`,
      displayName: names[args.platform] ?? args.platform,
      username: `demo_${args.platform}`,
      accessTokenEnc: "demo_token",
      scopes: ["publish"],
      status: "active",
      connectedBy: user._id,
      createdAt: Date.now(),
    });
  },
});
