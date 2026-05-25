import { internalAction, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { requirePermission } from "./lib/auth";
import { writeAuditLog } from "./lib/audit";
import { randomSuffix } from "./lib/slug";

export const getByToken = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const record = await ctx.db
      .query("approvalTokens")
      .withIndex("by_token", (q) => q.eq("token", token))
      .unique();

    if (!record || record.usedAt || record.expiresAt < Date.now()) {
      return null;
    }

    const post = await ctx.db.get(record.postId);
    const org = await ctx.db.get(record.organizationId);
    return {
      postTitle: post?.title ?? "Post",
      bodyPreview: post?.content.body.slice(0, 280) ?? "",
      orgName: org?.name ?? "Workspace",
      expiresAt: record.expiresAt,
    };
  },
});

export const approveWithToken = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const record = await ctx.db
      .query("approvalTokens")
      .withIndex("by_token", (q) => q.eq("token", token))
      .unique();

    if (!record || record.usedAt || record.expiresAt < Date.now()) {
      throw new Error("Invalid or expired approval link");
    }

    const post = await ctx.db.get(record.postId);
    if (!post) throw new Error("Post not found");

    await ctx.db.patch(record.postId, {
      status: "approved",
      updatedAt: Date.now(),
    });
    await ctx.db.patch(record._id, { usedAt: Date.now() });

    await writeAuditLog(ctx, {
      organizationId: record.organizationId,
      actorType: "approval_link",
      action: "post.approve",
      resourceType: "post",
      resourceId: record.postId,
    });

    await ctx.scheduler.runAfter(0, internal.notifications.createInternal, {
      organizationId: record.organizationId,
      type: "post.approved",
      title: "Post approved via link",
      body: "A post was approved using the approval link.",
      link: "/dashboard/calendar",
    });

    return { postId: record.postId };
  },
});

export const requestWithSlack = mutation({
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

    const token = `apr_${randomSuffix()}${randomSuffix()}`;
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;

    await ctx.db.insert("approvalTokens", {
      organizationId: post.organizationId,
      postId,
      token,
      expiresAt,
      createdBy: user._id,
      createdAt: Date.now(),
    });

    await ctx.scheduler.runAfter(0, internal.approvals.notifySlack, {
      organizationId: post.organizationId,
      postId,
      token,
      bodyPreview: post.content.body.slice(0, 200),
    });

    await writeAuditLog(ctx, {
      organizationId: post.organizationId,
      actorUserId: user._id,
      action: "post.submit_review",
      resourceType: "post",
      resourceId: postId,
    });

    return { token };
  },
});

export const notifySlack = internalAction({
  args: {
    organizationId: v.id("organizations"),
    postId: v.id("posts"),
    token: v.string(),
    bodyPreview: v.string(),
  },
  handler: async (ctx, args): Promise<{ sent: boolean }> => {
    const org = await ctx.runQuery(internal.billing.getOrgById, {
      organizationId: args.organizationId,
    });
    const webhookUrl = org?.settings.slackWebhookUrl;
    if (!webhookUrl) return { sent: false };

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const approveUrl = `${appUrl}/approve/${args.token}`;

    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: `📋 Post awaiting approval on SocialOS`,
        blocks: [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: `*Approval needed*\n>${args.bodyPreview.replace(/\n/g, "\n>")}`,
            },
          },
          {
            type: "actions",
            elements: [
              {
                type: "button",
                text: { type: "plain_text", text: "Approve" },
                url: approveUrl,
                style: "primary",
              },
              {
                type: "button",
                text: { type: "plain_text", text: "Open calendar" },
                url: `${appUrl}/dashboard/calendar`,
              },
            ],
          },
        ],
      }),
    });

    return { sent: res.ok };
  },
});
