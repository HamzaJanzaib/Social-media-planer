import type { ActionCtx } from "../_generated/server";
import { internal } from "../_generated/api";

const WINDOW_MS = 60_000;
const DEFAULT_LIMIT = 120;

export async function checkApiRateLimit(
  ctx: ActionCtx,
  key: string,
  limit = DEFAULT_LIMIT
): Promise<{ allowed: boolean; retryAfterMs?: number }> {
  return await ctx.runMutation(internal.rateLimit.checkAndIncrement, {
    key,
    limit,
    windowMs: WINDOW_MS,
  });
}
