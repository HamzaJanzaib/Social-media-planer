import { action, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { requirePermission, requireOrgMember } from "./lib/auth";
import { encryptToken, decryptToken } from "./lib/encrypt";

export const getConnection = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireOrgMember(ctx, organizationId);
    return await ctx.db
      .query("integrationConnections")
      .withIndex("by_org_provider", (q) =>
        q.eq("organizationId", organizationId).eq("provider", "hubspot")
      )
      .unique();
  },
});

export const connect = mutation({
  args: {
    organizationId: v.id("organizations"),
    accessToken: v.string(),
    portalId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "integrations:manage"
    );

    const accessTokenEnc = await encryptToken(args.accessToken);
    const existing = await ctx.db
      .query("integrationConnections")
      .withIndex("by_org_provider", (q) =>
        q.eq("organizationId", args.organizationId).eq("provider", "hubspot")
      )
      .unique();

    const data = {
      organizationId: args.organizationId,
      provider: "hubspot" as const,
      accessTokenEnc,
      metadata: { portalId: args.portalId },
      status: "active" as const,
      connectedBy: user._id,
      createdAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, data);
      return existing._id;
    }
    return await ctx.db.insert("integrationConnections", data);
  },
});

/** Push CRM contacts to HubSpot. */
export const syncContacts = action({
  args: { organizationId: v.id("organizations") },
  handler: async (
    ctx,
    { organizationId }
  ): Promise<{ synced: number; message: string }> => {
    const connection = await ctx.runQuery(api.hubspot.getConnection, {
      organizationId,
    });
    if (!connection?.accessTokenEnc) {
      return { synced: 0, message: "HubSpot not connected" };
    }

    const token = await decryptToken(connection.accessTokenEnc);
    const contacts: Doc<"crmContacts">[] = await ctx.runQuery(
      api.crm.listContacts,
      { organizationId }
    );

    if (!process.env.HUBSPOT_CLIENT_ID) {
      return {
        synced: contacts.length,
        message: "Demo sync — set HUBSPOT_CLIENT_ID for live API",
      };
    }

    let synced = 0;
    for (const c of contacts.slice(0, 50)) {
      const parts = c.displayName.split(" ");
      const res = await fetch("https://api.hubapi.com/crm/v3/objects/contacts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          properties: {
            email:
              c.email ??
              `${parts[0]?.toLowerCase() ?? "contact"}@socialos-import.local`,
            firstname: parts[0] ?? "Contact",
            lastname: parts.slice(1).join(" ") || "Imported",
          },
        }),
      });
      if (res.ok) synced++;
    }

    return { synced, message: `Synced ${synced} contacts to HubSpot` };
  },
});
