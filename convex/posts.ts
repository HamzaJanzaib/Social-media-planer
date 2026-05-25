import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { requirePermission, requireOrgMember } from "./lib/auth";
import { writeAuditLog } from "./lib/audit";
import { assertScheduledPostLimit } from "./lib/plans";

const postStatus = v.union(
  v.literal("idea"),
  v.literal("draft"),
  v.literal("in_review"),
  v.literal("approved"),
  v.literal("scheduled"),
  v.literal("publishing"),
  v.literal("published"),
  v.literal("failed"),
  v.literal("archived")
);

export const list = query({
  args: {
    organizationId: v.id("organizations"),
    status: v.optional(postStatus),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { organizationId, status, limit = 50 }) => {
    await requireOrgMember(ctx, organizationId);

    if (status) {
      return await ctx.db
        .query("posts")
        .withIndex("by_org_status", (q) =>
          q.eq("organizationId", organizationId).eq("status", status)
        )
        .order("desc")
        .take(limit);
    }

    return await ctx.db
      .query("posts")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .order("desc")
      .take(limit);
  },
});

export const listByDateRange = query({
  args: {
    organizationId: v.id("organizations"),
    startAt: v.number(),
    endAt: v.number(),
  },
  handler: async (ctx, { organizationId, startAt, endAt }) => {
    await requireOrgMember(ctx, organizationId);

    const posts = await ctx.db
      .query("posts")
      .withIndex("by_org_scheduledAt", (q) =>
        q.eq("organizationId", organizationId)
      )
      .collect();

    return posts.filter((p) => {
      if (!p.scheduledAt) return false;
      return p.scheduledAt >= startAt && p.scheduledAt <= endAt;
    });
  },
});

export const get = query({
  args: { postId: v.id("posts") },
  handler: async (ctx, { postId }) => {
    const post = await ctx.db.get(postId);
    if (!post) return null;
    await requireOrgMember(ctx, post.organizationId);
    return post;
  },
});

export const createDraft = mutation({
  args: {
    organizationId: v.id("organizations"),
    body: v.string(),
    title: v.optional(v.string()),
    timezone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "posts:create"
    );

    const org = await ctx.db.get(args.organizationId);
    if (!org) throw new Error("Organization not found");

    const now = Date.now();
    const postId = await ctx.db.insert("posts", {
      organizationId: args.organizationId,
      title: args.title,
      status: "draft",
      content: { body: args.body },
      mediaAssetIds: [],
      timezone: args.timezone ?? org.timezone,
      createdBy: user._id,
      createdAt: now,
      updatedAt: now,
    });

    await writeAuditLog(ctx, {
      organizationId: args.organizationId,
      actorUserId: user._id,
      action: "post.create",
      resourceType: "post",
      resourceId: postId,
    });

    return postId;
  },
});

export const update = mutation({
  args: {
    postId: v.id("posts"),
    body: v.optional(v.string()),
    title: v.optional(v.string()),
    status: v.optional(postStatus),
  },
  handler: async (ctx, { postId, body, title, status }) => {
    const post = await ctx.db.get(postId);
    if (!post) throw new Error("Post not found");

    const { user } = await requirePermission(
      ctx,
      post.organizationId,
      "posts:create"
    );

    await ctx.db.patch(postId, {
      title: title ?? post.title,
      status: status ?? post.status,
      content: body !== undefined ? { ...post.content, body } : post.content,
      updatedAt: Date.now(),
    });

    await writeAuditLog(ctx, {
      organizationId: post.organizationId,
      actorUserId: user._id,
      action: "post.update",
      resourceType: "post",
      resourceId: postId,
    });
  },
});

export const schedule = mutation({
  args: {
    postId: v.id("posts"),
    scheduledAt: v.number(),
    socialAccountIds: v.array(v.id("socialAccounts")),
  },
  handler: async (ctx, { postId, scheduledAt, socialAccountIds }) => {
    const post = await ctx.db.get(postId);
    if (!post) throw new Error("Post not found");

    const { user } = await requirePermission(
      ctx,
      post.organizationId,
      "posts:publish"
    );

    if (scheduledAt < Date.now()) {
      throw new Error("Cannot schedule in the past");
    }

    const org = await ctx.db.get(post.organizationId);
    if (!org) throw new Error("Organization not found");

    if (org.settings.approvalRequired && post.status !== "approved") {
      throw new Error("Post must be approved before scheduling");
    }

    assertScheduledPostLimit(org.planId, org.usage.scheduledPostsThisMonth);

    if (socialAccountIds.length === 0) {
      throw new Error("Select at least one social account");
    }

    const existingTargets = await ctx.db
      .query("postTargets")
      .withIndex("by_post", (q) => q.eq("postId", postId))
      .collect();
    for (const t of existingTargets) {
      await ctx.db.delete(t._id);
    }

    for (const socialAccountId of socialAccountIds) {
      const account = await ctx.db.get(socialAccountId);
      if (!account || account.organizationId !== post.organizationId) {
        throw new Error("Invalid social account");
      }
      if (account.status !== "active") {
        throw new Error(`Account ${account.displayName} is not active`);
      }
      await ctx.db.insert("postTargets", {
        postId,
        organizationId: post.organizationId,
        socialAccountId,
        platform: account.platform,
        status: "pending",
      });
    }

    await ctx.db.patch(postId, {
      scheduledAt,
      status: "scheduled",
      updatedAt: Date.now(),
      idempotencyKey: `publish:${postId}:${scheduledAt}`,
    });

    await ctx.db.patch(post.organizationId, {
      usage: {
        ...org.usage,
        scheduledPostsThisMonth: org.usage.scheduledPostsThisMonth + 1,
      },
      updatedAt: Date.now(),
    });

    await writeAuditLog(ctx, {
      organizationId: post.organizationId,
      actorUserId: user._id,
      action: "post.schedule",
      resourceType: "post",
      resourceId: postId,
      metadata: { scheduledAt },
    });

    await ctx.scheduler.runAt(scheduledAt, internal.publish.run, { postId });
  },
});

/** API access — list posts by org (no Clerk auth). */
export const listForApi = internalQuery({
  args: {
    organizationId: v.id("organizations"),
    status: v.optional(postStatus),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    if (args.status) {
      const status = args.status;
      return await ctx.db
        .query("posts")
        .withIndex("by_org_status", (q) =>
          q.eq("organizationId", args.organizationId).eq("status", status)
        )
        .order("desc")
        .take(limit);
    }
    return await ctx.db
      .query("posts")
      .withIndex("by_org", (q) => q.eq("organizationId", args.organizationId))
      .order("desc")
      .take(limit);
  },
});

export const createDraftForApi = internalMutation({
  args: {
    organizationId: v.id("organizations"),
    body: v.string(),
    createdByUserId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const org = await ctx.db.get(args.organizationId);
    if (!org) throw new Error("Organization not found");
    const now = Date.now();
    return await ctx.db.insert("posts", {
      organizationId: args.organizationId,
      status: "draft",
      content: { body: args.body },
      mediaAssetIds: [],
      timezone: org.timezone,
      createdBy: args.createdByUserId,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const submitForReview = mutation({
  args: { postId: v.id("posts") },
  handler: async (ctx, { postId }) => {
    const post = await ctx.db.get(postId);
    if (!post) throw new Error("Post not found");
    const { user } = await requirePermission(
      ctx,
      post.organizationId,
      "posts:create"
    );

    await ctx.db.patch(postId, {
      status: "in_review",
      updatedAt: Date.now(),
    });

    await writeAuditLog(ctx, {
      organizationId: post.organizationId,
      actorUserId: user._id,
      action: "post.submit_review",
      resourceType: "post",
      resourceId: postId,
    });
  },
});

/** Publish immediately (runs publish pipeline). */
export const publishNow = mutation({
  args: {
    postId: v.id("posts"),
    socialAccountIds: v.array(v.id("socialAccounts")),
  },
  handler: async (ctx, { postId, socialAccountIds }) => {
    const post = await ctx.db.get(postId);
    if (!post) throw new Error("Post not found");

    await requirePermission(ctx, post.organizationId, "posts:publish");

    const existingTargets = await ctx.db
      .query("postTargets")
      .withIndex("by_post", (q) => q.eq("postId", postId))
      .collect();
    for (const t of existingTargets) {
      await ctx.db.delete(t._id);
    }

    for (const socialAccountId of socialAccountIds) {
      const account = await ctx.db.get(socialAccountId);
      if (!account || account.organizationId !== post.organizationId) {
        throw new Error("Invalid social account");
      }
      await ctx.db.insert("postTargets", {
        postId,
        organizationId: post.organizationId,
        socialAccountId,
        platform: account.platform,
        status: "pending",
      });
    }

    await ctx.db.patch(postId, {
      status: "scheduled",
      updatedAt: Date.now(),
    });

    await ctx.scheduler.runAfter(0, internal.publish.run, { postId });
  },
});

export const approve = mutation({
  args: { postId: v.id("posts") },
  handler: async (ctx, { postId }) => {
    const post = await ctx.db.get(postId);
    if (!post) throw new Error("Post not found");

    const { user } = await requirePermission(
      ctx,
      post.organizationId,
      "posts:approve"
    );

    await ctx.db.patch(postId, {
      status: "approved",
      approvedBy: user._id,
      updatedAt: Date.now(),
    });

    await writeAuditLog(ctx, {
      organizationId: post.organizationId,
      actorUserId: user._id,
      action: "post.approve",
      resourceType: "post",
      resourceId: postId,
    });

    await ctx.scheduler.runAfter(0, internal.notifications.createInternal, {
      organizationId: post.organizationId,
      type: "post.approved",
      title: "Post approved",
      body: "A post was approved and is ready to schedule or publish.",
      link: "/dashboard/calendar",
    });
  },
});

export const importBulk = mutation({
  args: {
    organizationId: v.id("organizations"),
    rows: v.array(
      v.object({
        body: v.string(),
        title: v.optional(v.string()),
        scheduledAt: v.optional(v.number()),
      })
    ),
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "posts:create"
    );

    const org = await ctx.db.get(args.organizationId);
    if (!org) throw new Error("Organization not found");

    const now = Date.now();
    let created = 0;

    for (const row of args.rows) {
      if (!row.body.trim()) continue;
      await ctx.db.insert("posts", {
        organizationId: args.organizationId,
        title: row.title,
        status: row.scheduledAt ? "draft" : "draft",
        content: { body: row.body.trim() },
        mediaAssetIds: [],
        scheduledAt: row.scheduledAt,
        timezone: org.timezone,
        createdBy: user._id,
        createdAt: now,
        updatedAt: now,
      });
      created++;
    }

    await writeAuditLog(ctx, {
      organizationId: args.organizationId,
      actorUserId: user._id,
      action: "post.bulk_import",
      resourceType: "organization",
      resourceId: args.organizationId,
      metadata: { count: created },
    });

    return { created };
  },
});
