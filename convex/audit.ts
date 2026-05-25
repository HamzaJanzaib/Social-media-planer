import { query } from "./_generated/server";
import { v } from "convex/values";
import { requireOrgMember } from "./lib/auth";
import { ROLES } from "./lib/rbac";

export const list = query({
  args: {
    organizationId: v.id("organizations"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { organizationId, limit = 100 }) => {
    const { member } = await requireOrgMember(ctx, organizationId);
    if (member.role !== ROLES.owner && member.role !== ROLES.admin) {
      throw new Error("Forbidden");
    }

    return await ctx.db
      .query("auditLogs")
      .withIndex("by_org_created", (q) =>
        q.eq("organizationId", organizationId)
      )
      .order("desc")
      .take(limit);
  },
});

export const exportCsv = query({
  args: {
    organizationId: v.id("organizations"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { organizationId, limit = 500 }) => {
    const { member } = await requireOrgMember(ctx, organizationId);
    if (member.role !== ROLES.owner && member.role !== ROLES.admin) {
      throw new Error("Forbidden");
    }

    const logs = await ctx.db
      .query("auditLogs")
      .withIndex("by_org_created", (q) =>
        q.eq("organizationId", organizationId)
      )
      .order("desc")
      .take(limit);

    const header = "timestamp,action,resourceType,resourceId,actorType\n";
    const rows = logs
      .map((l) => {
        const ts = new Date(l.createdAt).toISOString();
        return `${ts},${l.action},${l.resourceType},${l.resourceId ?? ""},${l.actorType}`;
      })
      .join("\n");

    return header + rows;
  },
});
