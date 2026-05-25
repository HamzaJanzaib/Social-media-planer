import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireOrgMember, requirePermission } from "./lib/auth";
import { writeAuditLog } from "./lib/audit";

export const listContacts = query({
  args: {
    organizationId: v.id("organizations"),
    stage: v.optional(v.string()),
  },
  handler: async (ctx, { organizationId, stage }) => {
    await requireOrgMember(ctx, organizationId);

    if (stage) {
      return await ctx.db
        .query("crmContacts")
        .withIndex("by_org_stage", (q) =>
          q.eq("organizationId", organizationId).eq("stage", stage)
        )
        .collect();
    }

    return await ctx.db
      .query("crmContacts")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();
  },
});

export const createContact = mutation({
  args: {
    organizationId: v.id("organizations"),
    displayName: v.string(),
    email: v.optional(v.string()),
    stage: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "crm:write"
    );

    const now = Date.now();
    const contactId = await ctx.db.insert("crmContacts", {
      organizationId: args.organizationId,
      displayName: args.displayName,
      email: args.email,
      socialHandles: [],
      tags: [],
      stage: args.stage ?? "lead",
      ownerId: user._id,
      notes: args.notes,
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("crmActivities", {
      contactId,
      organizationId: args.organizationId,
      type: "note",
      summary: "Contact created",
      createdBy: user._id,
      createdAt: now,
    });

    await writeAuditLog(ctx, {
      organizationId: args.organizationId,
      actorUserId: user._id,
      action: "crm.contact.create",
      resourceType: "crmContact",
      resourceId: contactId,
    });

    return contactId;
  },
});

export const updateStage = mutation({
  args: {
    contactId: v.id("crmContacts"),
    stage: v.string(),
  },
  handler: async (ctx, { contactId, stage }) => {
    const contact = await ctx.db.get(contactId);
    if (!contact) throw new Error("Contact not found");

    const { user } = await requirePermission(
      ctx,
      contact.organizationId,
      "crm:write"
    );

    const now = Date.now();
    await ctx.db.patch(contactId, { stage, updatedAt: now });

    await ctx.db.insert("crmActivities", {
      contactId,
      organizationId: contact.organizationId,
      type: "stage_change",
      summary: `Moved to ${stage}`,
      metadata: { from: contact.stage, to: stage },
      createdBy: user._id,
      createdAt: now,
    });
  },
});

export const listActivities = query({
  args: { contactId: v.id("crmContacts") },
  handler: async (ctx, { contactId }) => {
    const contact = await ctx.db.get(contactId);
    if (!contact) return [];
    await requireOrgMember(ctx, contact.organizationId);
    return await ctx.db
      .query("crmActivities")
      .withIndex("by_contact", (q) => q.eq("contactId", contactId))
      .order("desc")
      .take(20);
  },
});
