import type { QueryCtx, MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { hashApiKey } from "./crypto";

type DbCtx = QueryCtx | MutationCtx;

export async function verifyApiKeyFromHeader(
  ctx: DbCtx,
  authorization: string | null
): Promise<{ organizationId: Id<"organizations">; scopes: string[] } | null> {
  if (!authorization?.startsWith("Bearer ")) return null;
  const rawKey = authorization.slice(7).trim();
  if (!rawKey.startsWith("sos_live_")) return null;

  const keyHash = await hashApiKey(rawKey);
  const record = await ctx.db
    .query("apiKeys")
    .withIndex("by_hash", (q) => q.eq("keyHash", keyHash))
    .unique();

  if (!record) return null;
  if (record.expiresAt && record.expiresAt < Date.now()) return null;

  return { organizationId: record.organizationId, scopes: record.scopes };
}
