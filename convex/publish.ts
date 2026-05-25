import { internalAction, internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { decryptToken } from "./lib/encrypt";

export const getPayload = internalQuery({
  args: { postId: v.id("posts") },
  handler: async (ctx, { postId }) => {
    const post = await ctx.db.get(postId);
    if (!post) return null;

    const targets = await ctx.db
      .query("postTargets")
      .withIndex("by_post", (q) => q.eq("postId", postId))
      .collect();

    const enriched = await Promise.all(
      targets.map(async (t) => {
        const account = await ctx.db.get(t.socialAccountId);
        return { target: t, account };
      })
    );

    return { post, targets: enriched };
  },
});

export const applyResults = internalMutation({
  args: {
    postId: v.id("posts"),
    results: v.array(
      v.object({
        targetId: v.id("postTargets"),
        ok: v.boolean(),
        platformPostId: v.optional(v.string()),
        platformPermalink: v.optional(v.string()),
        errorMessage: v.optional(v.string()),
      })
    ),
  },
  handler: async (ctx, { postId, results }) => {
    const post = await ctx.db.get(postId);
    if (!post) return;

    const now = Date.now();
    let allOk = true;

    for (const r of results) {
      if (r.ok) {
        await ctx.db.patch(r.targetId, {
          status: "published",
          platformPostId: r.platformPostId,
          platformPermalink: r.platformPermalink,
          publishedAt: now,
        });
        await ctx.db.insert("postMetrics", {
          postTargetId: r.targetId,
          organizationId: post.organizationId,
          impressions: 0,
          reach: 0,
          likes: 0,
          comments: 0,
          shares: 0,
          clicks: 0,
          saves: 0,
          engagementRate: 0,
          fetchedAt: now,
        });
      } else {
        allOk = false;
        await ctx.db.patch(r.targetId, {
          status: "failed",
          errorMessage: r.errorMessage ?? "Publish failed",
        });
      }
    }

    await ctx.db.patch(postId, {
      status: allOk ? "published" : "failed",
      publishedAt: allOk ? now : undefined,
      updatedAt: now,
    });

    if (allOk) {
      await ctx.scheduler.runAfter(0, internal.webhooks.dispatch, {
        organizationId: post.organizationId,
        event: "post.published",
        payload: { postId: postId as string },
      });
      await ctx.scheduler.runAfter(0, internal.integrations.notifySlack, {
        organizationId: post.organizationId,
        text: `✅ Post published to ${results.length} channel(s) on SocialOS`,
      });
      await ctx.scheduler.runAfter(0, internal.notifications.createInternal, {
        organizationId: post.organizationId,
        type: "post.published",
        title: "Post published",
        body: "Your scheduled post was published successfully.",
        link: "/dashboard/calendar",
      });
    } else {
      await ctx.scheduler.runAfter(0, internal.notifications.createInternal, {
        organizationId: post.organizationId,
        type: "post.failed",
        title: "Publish failed",
        body: "One or more channels failed to publish. Check the calendar.",
        link: "/dashboard/calendar",
      });
    }
  },
});

/** Publish via platform adapters (runs in action for external API calls). */
export const run = internalAction({
  args: { postId: v.id("posts") },
  handler: async (ctx, { postId }) => {
    const payload = await ctx.runQuery(internal.publish.getPayload, { postId });
    if (!payload?.post) return;

    const { post, targets } = payload;
    if (post.status !== "scheduled" && post.status !== "publishing") return;

    await ctx.runMutation(internal.publish.markPublishing, { postId });

    const { getAdapter } = await import("@socialos/integrations");
    const results: {
      targetId: typeof targets[0]["target"]["_id"];
      ok: boolean;
      platformPostId?: string;
      platformPermalink?: string;
      errorMessage?: string;
    }[] = [];

    for (const { target, account } of targets) {
      if (!account || account.status !== "active") {
        results.push({
          targetId: target._id,
          ok: false,
          errorMessage: "Account inactive",
        });
        continue;
      }

      try {
        const token = await decryptToken(account.accessTokenEnc);
        const adapter = getAdapter(account.platform);
        const mediaUrls: string[] = [];
        const outcome = await adapter.publishPost(
          token,
          account.externalAccountId,
          {
            body: post.content.body,
            link: post.content.link,
            mediaUrls,
          }
        );
        results.push({
          targetId: target._id,
          ok: true,
          platformPostId: outcome.platformPostId,
          platformPermalink: outcome.permalink,
        });
      } catch (err) {
        results.push({
          targetId: target._id,
          ok: false,
          errorMessage: err instanceof Error ? err.message : "Unknown error",
        });
      }
    }

    await ctx.runMutation(internal.publish.applyResults, { postId, results });
  },
});

export const markPublishing = internalMutation({
  args: { postId: v.id("posts") },
  handler: async (ctx, { postId }) => {
    await ctx.db.patch(postId, { status: "publishing", updatedAt: Date.now() });
  },
});
