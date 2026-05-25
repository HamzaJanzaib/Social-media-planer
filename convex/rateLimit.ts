import { internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const checkAndIncrement = internalMutation({
  args: {
    key: v.string(),
    limit: v.number(),
    windowMs: v.number(),
  },
  handler: async (ctx, { key, limit, windowMs }) => {
    const now = Date.now();
    const windowStart = Math.floor(now / windowMs) * windowMs;
    const recordKey = `${key}:${windowStart}`;

    const existing = await ctx.db
      .query("apiRateLimits")
      .withIndex("by_key", (q) => q.eq("key", recordKey))
      .unique();

    if (!existing) {
      await ctx.db.insert("apiRateLimits", {
        key: recordKey,
        windowStart,
        count: 1,
      });
      return { allowed: true };
    }

    if (existing.count >= limit) {
      const retryAfterMs = windowStart + windowMs - now;
      return { allowed: false, retryAfterMs };
    }

    await ctx.db.patch(existing._id, { count: existing.count + 1 });
    return { allowed: true };
  },
});
