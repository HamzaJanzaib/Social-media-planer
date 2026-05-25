import { internalAction, internalQuery, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { requirePermission } from "./lib/auth";

export const list = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requirePermission(ctx, organizationId, "integrations:manage");
    return await ctx.db
      .query("webhookSubscriptions")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();
  },
});

export const create = mutation({
  args: {
    organizationId: v.id("organizations"),
    url: v.string(),
    events: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    await requirePermission(ctx, args.organizationId, "integrations:manage");

    const secretBytes = new Uint8Array(32);
    crypto.getRandomValues(secretBytes);
    const secret = Array.from(secretBytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    return await ctx.db.insert("webhookSubscriptions", {
      organizationId: args.organizationId,
      url: args.url,
      secret,
      events: args.events,
      isActive: true,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { webhookId: v.id("webhookSubscriptions") },
  handler: async (ctx, { webhookId }) => {
    const wh = await ctx.db.get(webhookId);
    if (!wh) throw new Error("Webhook not found");
    await requirePermission(ctx, wh.organizationId, "integrations:manage");
    await ctx.db.delete(webhookId);
  },
});

export const dispatch = internalAction({
  args: {
    organizationId: v.id("organizations"),
    event: v.string(),
    payload: v.any(),
  },
  handler: async (ctx, args) => {
    const subs = await ctx.runQuery(internal.webhooks.listActive, {
      organizationId: args.organizationId,
      event: args.event,
    });

    for (const sub of subs) {
      try {
        const body = JSON.stringify({
          event: args.event,
          data: args.payload,
          timestamp: Date.now(),
        });
        const sig = await hmacSha256(sub.secret, body);
        await fetch(sub.url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-SocialOS-Event": args.event,
            "X-SocialOS-Signature": `sha256=${sig}`,
          },
          body,
        });
      } catch (e) {
        console.error("Webhook delivery failed", sub.url, e);
      }
    }
  },
});

export const listActive = internalQuery({
  args: {
    organizationId: v.id("organizations"),
    event: v.string(),
  },
  handler: async (ctx, args) => {
    const all = await ctx.db
      .query("webhookSubscriptions")
      .withIndex("by_org", (q) => q.eq("organizationId", args.organizationId))
      .collect();

    return all.filter(
      (s) => s.isActive && s.events.includes(args.event)
    );
  },
});

async function hmacSha256(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(message)
  );
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
