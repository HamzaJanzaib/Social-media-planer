import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireOrgMember, requirePermission } from "./lib/auth";
import { writeAuditLog } from "./lib/audit";
import {
  getActions,
  matchesRule,
  simpleSentiment,
  suggestReply,
} from "./lib/automation";
export const listThreads = query({
  args: {
    organizationId: v.id("organizations"),
    status: v.optional(
      v.union(v.literal("open"), v.literal("pending"), v.literal("resolved"))
    ),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { organizationId, status, limit = 50 }) => {
    await requireOrgMember(ctx, organizationId);

    if (status) {
      return await ctx.db
        .query("inboxThreads")
        .withIndex("by_org_status", (q) =>
          q.eq("organizationId", organizationId).eq("status", status)
        )
        .order("desc")
        .take(limit);
    }

    return await ctx.db
      .query("inboxThreads")
      .withIndex("by_org_updatedAt", (q) =>
        q.eq("organizationId", organizationId)
      )
      .order("desc")
      .take(limit);
  },
});

export const getThread = query({
  args: { threadId: v.id("inboxThreads") },
  handler: async (ctx, { threadId }) => {
    const thread = await ctx.db.get(threadId);
    if (!thread) return null;
    await requireOrgMember(ctx, thread.organizationId);
    return thread;
  },
});

export const listMessages = query({
  args: { threadId: v.id("inboxThreads") },
  handler: async (ctx, { threadId }) => {
    const thread = await ctx.db.get(threadId);
    if (!thread) return [];
    await requireOrgMember(ctx, thread.organizationId);
    return await ctx.db
      .query("inboxMessages")
      .withIndex("by_thread", (q) => q.eq("threadId", threadId))
      .order("asc")
      .collect();
  },
});

export const reply = mutation({
  args: {
    threadId: v.id("inboxThreads"),
    body: v.string(),
    isAutomated: v.optional(v.boolean()),
    aiConfidence: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const thread = await ctx.db.get(args.threadId);
    if (!thread) throw new Error("Thread not found");

    const { user } = await requirePermission(
      ctx,
      thread.organizationId,
      "inbox:reply"
    );

    const now = Date.now();
    await ctx.db.insert("inboxMessages", {
      threadId: args.threadId,
      organizationId: thread.organizationId,
      direction: "outbound",
      body: args.body,
      sentBy: args.isAutomated ? undefined : user._id,
      isAutomated: args.isAutomated ?? false,
      aiConfidence: args.aiConfidence,
      createdAt: now,
    });

    await ctx.db.patch(args.threadId, {
      lastMessageAt: now,
      status: "pending",
      unreadCount: 0,
    });

    await writeAuditLog(ctx, {
      organizationId: thread.organizationId,
      actorUserId: user._id,
      action: "inbox.reply",
      resourceType: "inboxThread",
      resourceId: args.threadId,
    });
  },
});

export const assign = mutation({
  args: {
    threadId: v.id("inboxThreads"),
    assigneeId: v.optional(v.id("users")),
  },
  handler: async (ctx, { threadId, assigneeId }) => {
    const thread = await ctx.db.get(threadId);
    if (!thread) throw new Error("Thread not found");
    const { user } = await requirePermission(
      ctx,
      thread.organizationId,
      "inbox:reply"
    );

    await ctx.db.patch(threadId, {
      assignedTo: assigneeId,
      status: assigneeId ? "pending" : thread.status,
    });

    await writeAuditLog(ctx, {
      organizationId: thread.organizationId,
      actorUserId: user._id,
      action: "inbox.assign",
      resourceType: "inboxThread",
      resourceId: threadId,
    });
  },
});

export const resolve = mutation({
  args: { threadId: v.id("inboxThreads") },
  handler: async (ctx, { threadId }) => {
    const thread = await ctx.db.get(threadId);
    if (!thread) throw new Error("Thread not found");
    const { user } = await requirePermission(
      ctx,
      thread.organizationId,
      "inbox:reply"
    );

    await ctx.db.patch(threadId, { status: "resolved", unreadCount: 0 });

    await writeAuditLog(ctx, {
      organizationId: thread.organizationId,
      actorUserId: user._id,
      action: "inbox.resolve",
      resourceType: "inboxThread",
      resourceId: threadId,
    });
  },
});

export const markRead = mutation({
  args: { threadId: v.id("inboxThreads") },
  handler: async (ctx, { threadId }) => {
    const thread = await ctx.db.get(threadId);
    if (!thread) throw new Error("Thread not found");
    await requireOrgMember(ctx, thread.organizationId);
    await ctx.db.patch(threadId, { unreadCount: 0 });
  },
});

export const suggestReplyForThread = query({
  args: { threadId: v.id("inboxThreads") },
  handler: async (ctx, { threadId }) => {
    const thread = await ctx.db.get(threadId);
    if (!thread) return null;
    await requireOrgMember(ctx, thread.organizationId);

    const messages = await ctx.db
      .query("inboxMessages")
      .withIndex("by_thread", (q) => q.eq("threadId", threadId))
      .order("desc")
      .take(5);

    const lastInbound = messages.find((m) => m.direction === "inbound");
    if (!lastInbound) return null;

    const templates = await ctx.db
      .query("replyTemplates")
      .withIndex("by_org", (q) => q.eq("organizationId", thread.organizationId))
      .collect();

    return suggestReply(lastInbound.body, templates);
  },
});

/** Process inbound message against automation rules (internal). */
export const processInbound = internalMutation({
  args: {
    threadId: v.id("inboxThreads"),
    messageId: v.id("inboxMessages"),
    body: v.string(),
    platform: v.string(),
  },
  handler: async (ctx, { threadId, messageId, body, platform }) => {
    const thread = await ctx.db.get(threadId);
    if (!thread) return;

    const org = await ctx.db.get(thread.organizationId);
    if (!org) return;

    const sentiment = simpleSentiment(body);
    await ctx.db.patch(threadId, { sentiment });

    const rules = (
      await ctx.db
        .query("automationRules")
        .withIndex("by_org", (q) =>
          q.eq("organizationId", thread.organizationId)
        )
        .collect()
    ).filter((r) => r.isActive);

    for (const rule of rules) {
      if (rule.trigger !== "inbound_comment" && rule.trigger !== "inbound_message") {
        continue;
      }
      if (!matchesRule(body, platform, sentiment, rule.conditions)) continue;

      const actions = getActions(rule.actions);
      const tags = [...thread.tags];
      if (actions.tag && !tags.includes(actions.tag)) tags.push(actions.tag);
      await ctx.db.patch(threadId, { tags });

      if (actions.createCrmContact && !thread.crmContactId) {
        const contactId = await ctx.db.insert("crmContacts", {
          organizationId: thread.organizationId,
          displayName: thread.participantHandle ?? "Social lead",
          socialHandles: thread.participantHandle
            ? [{ platform, handle: thread.participantHandle }]
            : [],
          tags: actions.tag ? [actions.tag] : [],
          stage: "lead",
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
        await ctx.db.patch(threadId, { crmContactId: contactId });
      }

      if (actions.autoReply?.templateBody && sentiment !== "negative") {
        const minConf = org.settings.minAutoReplyConfidence ?? 0.85;
        const confidence = 0.9;
        if (confidence >= minConf) {
          const now = Date.now();
          await ctx.db.insert("inboxMessages", {
            threadId,
            organizationId: thread.organizationId,
            direction: "outbound",
            body: actions.autoReply.templateBody.replace(
              "{{handle}}",
              thread.participantHandle ?? "there"
            ),
            isAutomated: true,
            aiConfidence: confidence,
            createdAt: now,
          });
          await ctx.db.patch(threadId, { lastMessageAt: now, unreadCount: 0 });
        }
      }
    }

    void messageId;
  },
});
