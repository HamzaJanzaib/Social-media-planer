import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requirePermission } from "./lib/auth";
import { generateApiKey, hashApiKey } from "./lib/crypto";

export const list = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requirePermission(ctx, organizationId, "integrations:manage");
    const keys = await ctx.db
      .query("apiKeys")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();
    return keys.map((k) => ({
      _id: k._id,
      name: k.name,
      prefix: k.prefix,
      scopes: k.scopes,
      lastUsedAt: k.lastUsedAt,
      expiresAt: k.expiresAt,
      createdAt: k.createdAt,
    }));
  },
});

export const create = mutation({
  args: {
    organizationId: v.id("organizations"),
    name: v.string(),
    scopes: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "integrations:manage"
    );

    const { key, prefix } = generateApiKey();
    const keyHash = await hashApiKey(key);

    const id = await ctx.db.insert("apiKeys", {
      organizationId: args.organizationId,
      name: args.name,
      keyHash,
      prefix,
      scopes: args.scopes ?? ["posts:read", "posts:write", "inbox:read"],
      createdBy: user._id,
      createdAt: Date.now(),
    });

    return { id, key, prefix };
  },
});

export const revoke = mutation({
  args: { apiKeyId: v.id("apiKeys") },
  handler: async (ctx, { apiKeyId }) => {
    const record = await ctx.db.get(apiKeyId);
    if (!record) throw new Error("API key not found");
    await requirePermission(ctx, record.organizationId, "integrations:manage");
    await ctx.db.delete(apiKeyId);
  },
});

export const verify = internalQuery({
  args: { rawKey: v.string() },
  handler: async (ctx, { rawKey }) => {
    const keyHash = await hashApiKey(rawKey);
    const record = await ctx.db
      .query("apiKeys")
      .withIndex("by_hash", (q) => q.eq("keyHash", keyHash))
      .unique();

    if (!record) return null;
    if (record.expiresAt && record.expiresAt < Date.now()) return null;

    return {
      organizationId: record.organizationId,
      scopes: record.scopes,
      apiKeyId: record._id,
    };
  },
});

export const touchLastUsed = internalMutation({
  args: { apiKeyId: v.id("apiKeys") },
  handler: async (ctx, { apiKeyId }) => {
    await ctx.db.patch(apiKeyId, { lastUsedAt: Date.now() });
  },
});
