import { internal } from "./_generated/api";
import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireOrgMember } from "./lib/auth";

/** Seed demo inbox, CRM, analytics, and templates for the active org. */
export const phase2Demo = mutation({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    const { user } = await requireOrgMember(ctx, organizationId);
    const now = Date.now();

    let socialAccount = await ctx.db
      .query("socialAccounts")
      .withIndex("by_org_platform", (q) =>
        q.eq("organizationId", organizationId).eq("platform", "instagram")
      )
      .first();

    if (!socialAccount) {
      const accountId = await ctx.db.insert("socialAccounts", {
        organizationId,
        platform: "instagram",
        externalAccountId: "demo_ig_account",
        displayName: "Demo Instagram",
        username: "demo_brand",
        accessTokenEnc: "stub",
        scopes: ["basic"],
        status: "active",
        connectedBy: user._id,
        createdAt: now,
      });
      socialAccount = await ctx.db.get(accountId);
    }

    if (!socialAccount) throw new Error("Failed to create demo account");

    const existingThreads = await ctx.db
      .query("inboxThreads")
      .withIndex("by_org_updatedAt", (q) =>
        q.eq("organizationId", organizationId)
      )
      .take(1);

    if (existingThreads.length === 0) {
      const demos = [
        {
          handle: "@sarah_creates",
          platform: "instagram",
          type: "comment" as const,
          subject: "Pricing question",
          messages: [
            { dir: "inbound" as const, body: "How much does your pro plan cost?" },
          ],
        },
        {
          handle: "@mike_shop",
          platform: "facebook",
          type: "dm" as const,
          subject: "Product availability",
          messages: [
            {
              dir: "inbound" as const,
              body: "Is the summer collection still available? Love your posts!",
            },
          ],
        },
        {
          handle: "@jenny_re",
          platform: "linkedin",
          type: "mention" as const,
          subject: "Partnership",
          messages: [
            {
              dir: "inbound" as const,
              body: "Would love to collaborate on a webinar. Are you open to it?",
            },
          ],
        },
      ];

      for (const demo of demos) {
        const threadId = await ctx.db.insert("inboxThreads", {
          organizationId,
          socialAccountId: socialAccount._id,
          platform: demo.platform,
          externalThreadId: `demo_${demo.handle}_${now}`,
          type: demo.type,
          participantHandle: demo.handle,
          subject: demo.subject,
          status: "open",
          lastMessageAt: now,
          unreadCount: 1,
          tags: [],
        });

        for (const msg of demo.messages) {
          const messageId = await ctx.db.insert("inboxMessages", {
            threadId,
            organizationId,
            direction: msg.dir,
            body: msg.body,
            isAutomated: false,
            createdAt: now,
          });

          await ctx.scheduler.runAfter(0, internal.inbox.processInbound, {
            threadId,
            messageId,
            body: msg.body,
            platform: demo.platform,
          });
        }
      }
    }

    const templates = await ctx.db
      .query("replyTemplates")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .take(1);

    if (templates.length === 0) {
      await ctx.db.insert("replyTemplates", {
        organizationId,
        name: "Pricing",
        body: "Hi {{handle}}! Our Pro plan starts at $49/mo. Happy to share details!",
      });
      await ctx.db.insert("replyTemplates", {
        organizationId,
        name: "Thanks",
        body: "Thanks so much {{handle}}! We appreciate your support. 🙌",
      });
    }

    const rules = await ctx.db
      .query("automationRules")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .take(1);

    if (rules.length === 0) {
      await ctx.db.insert("automationRules", {
        organizationId,
        name: "Pricing inquiries",
        trigger: "inbound_message",
        conditions: { keywords: ["price", "pricing", "cost"], platforms: [] },
        actions: {
          tag: "hot-lead",
          createCrmContact: true,
          autoReply: {
            templateBody:
              "Hi {{handle}}! Thanks for asking — we'll DM you pricing shortly.",
          },
        },
        isActive: true,
        createdAt: now,
      });
    }

    const contacts = await ctx.db
      .query("crmContacts")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .take(1);

    if (contacts.length === 0) {
      await ctx.db.insert("crmContacts", {
        organizationId,
        displayName: "Alex Johnson",
        email: "alex@example.com",
        socialHandles: [{ platform: "instagram", handle: "@alex_j" }],
        tags: ["vip"],
        stage: "qualified",
        ownerId: user._id,
        createdAt: now,
        updatedAt: now,
      });
    }

    await ctx.scheduler.runAfter(0, internal.analytics.rollupDaily, {
      organizationId,
    });

  },
});
