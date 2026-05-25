import {
  internalAction,
  internalMutation,
  internalQuery,
} from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { decryptToken, encryptToken } from "./lib/encrypt";

const EXPIRY_BUFFER_MS = 24 * 60 * 60 * 1000;

/** Mark social accounts past expiry when refresh is not possible. */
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

export const listRefreshable = internalQuery({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const accounts = await ctx.db.query("socialAccounts").collect();
    return accounts.filter(
      (a) =>
        a.status === "active" &&
        a.refreshTokenEnc &&
        a.tokenExpiresAt &&
        a.tokenExpiresAt < now + EXPIRY_BUFFER_MS * 2
    );
  },
});

export const applyRefresh = internalMutation({
  args: {
    accountId: v.id("socialAccounts"),
    accessToken: v.string(),
    expiresIn: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const accessTokenEnc = await encryptToken(args.accessToken);
    await ctx.db.patch(args.accountId, {
      accessTokenEnc,
      status: "active",
      tokenExpiresAt: args.expiresIn
        ? Date.now() + args.expiresIn * 1000
        : undefined,
    });
  },
});

/** Attempt OAuth token refresh for accounts with refresh tokens. */
export const refreshOAuthTokens = internalAction({
  args: {},
  handler: async (ctx): Promise<{ refreshed: number; failed: number }> => {
    const accounts = await ctx.runQuery(internal.tokens.listRefreshable, {});
    let refreshed = 0;
    let failed = 0;

    for (const account of accounts) {
      try {
        const refreshToken = await decryptToken(account.refreshTokenEnc!);
        let accessToken: string | undefined;
        let expiresIn: number | undefined;

        if (account.platform === "x" && process.env.X_CLIENT_ID) {
          const credentials = Buffer.from(
            `${process.env.X_CLIENT_ID}:${process.env.X_CLIENT_SECRET}`
          ).toString("base64");
          const res = await fetch("https://api.twitter.com/2/oauth2/token", {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization: `Basic ${credentials}`,
            },
            body: new URLSearchParams({
              grant_type: "refresh_token",
              refresh_token: refreshToken,
            }),
          });
          const data = (await res.json()) as {
            access_token?: string;
            expires_in?: number;
          };
          accessToken = data.access_token;
          expiresIn = data.expires_in;
        }

        if (account.platform === "youtube" && process.env.GOOGLE_CLIENT_ID) {
          const res = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
              client_id: process.env.GOOGLE_CLIENT_ID!,
              client_secret: process.env.GOOGLE_CLIENT_SECRET!,
              refresh_token: refreshToken,
              grant_type: "refresh_token",
            }),
          });
          const data = (await res.json()) as {
            access_token?: string;
            expires_in?: number;
          };
          accessToken = data.access_token;
          expiresIn = data.expires_in;
        }

        if (accessToken) {
          await ctx.runMutation(internal.tokens.applyRefresh, {
            accountId: account._id,
            accessToken,
            expiresIn,
          });
          refreshed++;
        } else {
          failed++;
        }
      } catch {
        failed++;
      }
    }

    return { refreshed, failed };
  },
});
