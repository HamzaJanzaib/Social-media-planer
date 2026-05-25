import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requirePermission, requireOrgMember } from "./lib/auth";

export const listFolders = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireOrgMember(ctx, organizationId);
    return await ctx.db
      .query("mediaFolders")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();
  },
});

export const listAssets = query({
  args: {
    organizationId: v.id("organizations"),
    folderId: v.optional(v.id("mediaFolders")),
  },
  handler: async (ctx, { organizationId, folderId }) => {
    await requireOrgMember(ctx, organizationId);
    const assets = await ctx.db
      .query("mediaAssets")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();
    if (folderId) {
      return assets.filter((a) => a.folderId === folderId);
    }
    return assets;
  },
});

export const createFolder = mutation({
  args: {
    organizationId: v.id("organizations"),
    name: v.string(),
    parentId: v.optional(v.id("mediaFolders")),
  },
  handler: async (ctx, args) => {
    await requirePermission(ctx, args.organizationId, "media:write");
    return await ctx.db.insert("mediaFolders", {
      organizationId: args.organizationId,
      name: args.name,
      parentId: args.parentId,
    });
  },
});

export const generateUploadUrl = mutation({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requirePermission(ctx, organizationId, "media:write");
    return await ctx.storage.generateUploadUrl();
  },
});

export const saveUploadedAsset = mutation({
  args: {
    organizationId: v.id("organizations"),
    storageId: v.id("_storage"),
    name: v.string(),
    mimeType: v.string(),
    sizeBytes: v.number(),
    folderId: v.optional(v.id("mediaFolders")),
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "media:write"
    );

    const url = await ctx.storage.getUrl(args.storageId);
    if (!url) throw new Error("Upload not found");

    const type = args.mimeType.startsWith("video/")
      ? ("video" as const)
      : args.mimeType.startsWith("image/")
        ? ("image" as const)
        : ("document" as const);

    const storageKey = `storage/${args.storageId}`;

    return await ctx.db.insert("mediaAssets", {
      organizationId: args.organizationId,
      name: args.name,
      type,
      mimeType: args.mimeType,
      storageKey,
      cdnUrl: url,
      sizeBytes: args.sizeBytes,
      folderId: args.folderId,
      tags: [],
      aiGenerated: false,
      createdBy: user._id,
      createdAt: Date.now(),
    });
  },
});

export const registerAsset = mutation({
  args: {
    organizationId: v.id("organizations"),
    name: v.string(),
    type: v.union(
      v.literal("image"),
      v.literal("video"),
      v.literal("document")
    ),
    mimeType: v.string(),
    cdnUrl: v.string(),
    sizeBytes: v.number(),
    folderId: v.optional(v.id("mediaFolders")),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "media:write"
    );

    const storageKey = `org/${args.organizationId}/${Date.now()}-${args.name}`;

    return await ctx.db.insert("mediaAssets", {
      organizationId: args.organizationId,
      name: args.name,
      type: args.type,
      mimeType: args.mimeType,
      storageKey,
      cdnUrl: args.cdnUrl,
      sizeBytes: args.sizeBytes,
      folderId: args.folderId,
      tags: args.tags ?? [],
      aiGenerated: false,
      createdBy: user._id,
      createdAt: Date.now(),
    });
  },
});
