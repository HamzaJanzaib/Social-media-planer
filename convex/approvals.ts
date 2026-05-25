import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { requirePermission } from "./lib/auth";
import { writeAuditLog } from "./lib/audit";

function randomToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export const createToken = internalMutation({
  args: { postId: v.id("posts") },
  handler: async (ctx, { postId }) => {
    const post = await ctx.db.get(postId);
    if (!post) return null;

    const token = randomToken();
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;

    await ctx.db.insert("approvalTokens", {
      postId,
      organizationId: post.organizationId,
      token,
      expiresAt,
      createdAt: Date.now(),
    });

    return token;
  },
});

export const approveByToken = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const record = await ctx.db
      .query("approvalTokens")
      .withIndex("by_token", (q) => q.eq("token", token))
      .unique();

    if (!record) throw new Error("Invalid approval link");
    if (record.usedAt) throw new Error("This link was already used");
    if (record.expiresAt < Date.now()) throw new Error("Approval link expired");

    const post = await ctx.db.get(record.postId);
    if (!post) throw new Error("Post not found");

    const identity = await ctx.auth.getUserIdentity();
    if (identity) {
      await requirePermission(ctx, post.organizationId, "posts:approve");
    }

    await ctx.db.patch(record.postId, {
      status: "approved",
      updatedAt: Date.now(),
    });
    await ctx.db.patch(record._id, { usedAt: Date.now() });

    await ctx.scheduler.runAfter(0, internal.notifications.createInternal, {
      organizationId: post.organizationId,
      type: "post.approved",
      title: "Post approved via link",
      body: "A post was approved using an approval link.",
      link: "/dashboard/calendar",
    });

    return { postId: record.postId, organizationId: post.organizationId };
  },
});

export const getPostForToken = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const record = await ctx.db
      .query("approvalTokens")
      .withIndex("by_token", (q) => q.eq("token", token))
      .unique();

    if (!record) return null;
    const post = await ctx.db.get(record.postId);
    if (!post) return null;

    return {
      valid: !record.usedAt && record.expiresAt >= Date.now(),
      post: {
        _id: post._id,
        status: post.status,
        body: post.content.body.slice(0, 500),
      },
    };
  },
});
