import { internalMutation } from "./_generated/server";

const EXPIRY_BUFFER_MS = 24 * 60 * 60 * 1000;

/** Mark social accounts with expired tokens (refresh handled per-platform in future). */
export const refreshExpiring = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const accounts = await ctx.db.query("socialAccounts").collect();
    let marked = 0;

    for (const account of accounts) {
      if (account.status !== "active") continue;
      if (!account.tokenExpiresAt) continue;
      if (account.tokenExpiresAt > now + EXPIRY_BUFFER_MS) continue;

      await ctx.db.patch(account._id, { status: "expired" });
      marked++;
    }

    return { marked };
  },
});
