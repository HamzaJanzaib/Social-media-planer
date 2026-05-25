import { internalMutation } from "./_generated/server";

/** Refresh metrics for published posts (simulated growth until platform APIs wired). */
export const syncPublished = internalMutation({
  args: {},
  handler: async (ctx) => {
    const targets = await ctx.db.query("postTargets").collect();
    let updated = 0;

    for (const target of targets) {
      if (target.status !== "published" || !target.platformPostId) continue;

      const existing = await ctx.db
        .query("postMetrics")
        .withIndex("by_target", (q) => q.eq("postTargetId", target._id))
        .first();

      if (!existing) continue;

      const bump = () => Math.floor(Math.random() * 50) + 5;
      const impressions = existing.impressions + bump();
      const likes = existing.likes + Math.floor(Math.random() * 8);
      const comments = existing.comments + Math.floor(Math.random() * 3);
      const shares = existing.shares + Math.floor(Math.random() * 2);
      const engagements = likes + comments + shares;
      const engagementRate =
        impressions > 0
          ? Math.round((engagements / impressions) * 10000) / 100
          : 0;

      await ctx.db.patch(existing._id, {
        impressions,
        reach: Math.round(impressions * 0.85),
        likes,
        comments,
        shares,
        engagementRate,
        fetchedAt: Date.now(),
      });
      updated++;
    }

    return { updated };
  },
});
