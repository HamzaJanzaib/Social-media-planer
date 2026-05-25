import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const postStatus = v.union(
  v.literal("idea"),
  v.literal("draft"),
  v.literal("in_review"),
  v.literal("approved"),
  v.literal("scheduled"),
  v.literal("publishing"),
  v.literal("published"),
  v.literal("failed"),
  v.literal("archived")
);

export default defineSchema({
  organizations: defineTable({
    name: v.string(),
    slug: v.string(),
    type: v.union(
      v.literal("business"),
      v.literal("agency"),
      v.literal("client")
    ),
    parentOrganizationId: v.optional(v.id("organizations")),
    industry: v.optional(v.string()),
    timezone: v.string(),
    brandKit: v.optional(
      v.object({
        primaryColor: v.optional(v.string()),
        logoAssetId: v.optional(v.id("mediaAssets")),
        voiceGuidelines: v.optional(v.string()),
      })
    ),
    whiteLabel: v.optional(
      v.object({
        customDomain: v.optional(v.string()),
        logoUrl: v.optional(v.string()),
        primaryColor: v.optional(v.string()),
        hideSocialOsBranding: v.boolean(),
      })
    ),
    settings: v.object({
      approvalRequired: v.boolean(),
      aiAutoPublish: v.boolean(),
      defaultLocale: v.string(),
      inboxSlaMinutes: v.optional(v.number()),
      minAutoReplyConfidence: v.optional(v.number()),
      hipaaMode: v.optional(v.boolean()),
      slackWebhookUrl: v.optional(v.string()),
    }),
    customDomain: v.optional(v.string()),
    stripeCustomerId: v.optional(v.string()),
    planId: v.optional(v.string()),
    usage: v.object({
      scheduledPostsThisMonth: v.number(),
      aiCreditsUsed: v.number(),
    }),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_parent", ["parentOrganizationId"])
    .index("by_stripe_customer", ["stripeCustomerId"])
    .index("by_custom_domain", ["customDomain"]),

  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_clerk", ["clerkId"])
    .index("by_email", ["email"]),

  organizationMembers: defineTable({
    organizationId: v.id("organizations"),
    userId: v.id("users"),
    role: v.string(),
    customPermissions: v.optional(v.array(v.string())),
    status: v.union(
      v.literal("active"),
      v.literal("invited"),
      v.literal("suspended")
    ),
    invitedBy: v.optional(v.id("users")),
    inviteEmail: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_org", ["organizationId"])
    .index("by_user", ["userId"])
    .index("by_org_user", ["organizationId", "userId"]),

  agencyClientAccess: defineTable({
    agencyOrganizationId: v.id("organizations"),
    clientOrganizationId: v.id("organizations"),
    userId: v.id("users"),
    role: v.string(),
  }).index("by_agency_user", ["agencyOrganizationId", "userId"]),

  socialAccounts: defineTable({
    organizationId: v.id("organizations"),
    platform: v.union(
      v.literal("instagram"),
      v.literal("facebook"),
      v.literal("linkedin"),
      v.literal("x"),
      v.literal("tiktok"),
      v.literal("youtube"),
      v.literal("pinterest")
    ),
    externalAccountId: v.string(),
    displayName: v.string(),
    username: v.optional(v.string()),
    profileImageUrl: v.optional(v.string()),
    accessTokenEnc: v.string(),
    refreshTokenEnc: v.optional(v.string()),
    tokenExpiresAt: v.optional(v.number()),
    scopes: v.array(v.string()),
    status: v.union(
      v.literal("active"),
      v.literal("expired"),
      v.literal("revoked")
    ),
    metadata: v.optional(v.any()),
    connectedBy: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_org", ["organizationId"])
    .index("by_org_platform", ["organizationId", "platform"]),

  postTemplates: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    body: v.string(),
    hashtags: v.optional(v.array(v.string())),
    platform: v.optional(v.string()),
    createdBy: v.id("users"),
    createdAt: v.number(),
  }).index("by_org", ["organizationId"]),

  approvalTokens: defineTable({
    postId: v.id("posts"),
    organizationId: v.id("organizations"),
    token: v.string(),
    expiresAt: v.number(),
    usedAt: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_token", ["token"]),

  campaigns: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    description: v.optional(v.string()),
    color: v.optional(v.string()),
    startDate: v.optional(v.string()),
    endDate: v.optional(v.string()),
    status: v.string(),
    createdAt: v.number(),
  }).index("by_org", ["organizationId"]),

  posts: defineTable({
    organizationId: v.id("organizations"),
    campaignId: v.optional(v.id("campaigns")),
    title: v.optional(v.string()),
    status: postStatus,
    content: v.object({
      body: v.string(),
      hashtags: v.optional(v.array(v.string())),
      link: v.optional(v.string()),
      firstComment: v.optional(v.string()),
    }),
    mediaAssetIds: v.array(v.id("mediaAssets")),
    scheduledAt: v.optional(v.number()),
    publishedAt: v.optional(v.number()),
    timezone: v.string(),
    createdBy: v.id("users"),
    approvedBy: v.optional(v.id("users")),
    idempotencyKey: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org", ["organizationId"])
    .index("by_org_status", ["organizationId", "status"])
    .index("by_org_scheduledAt", ["organizationId", "scheduledAt"]),

  postTargets: defineTable({
    postId: v.id("posts"),
    organizationId: v.id("organizations"),
    socialAccountId: v.id("socialAccounts"),
    platform: v.string(),
    platformPostId: v.optional(v.string()),
    platformPermalink: v.optional(v.string()),
    status: v.string(),
    errorMessage: v.optional(v.string()),
    publishedAt: v.optional(v.number()),
  })
    .index("by_post", ["postId"])
    .index("by_org_status", ["organizationId", "status"]),

  postMetrics: defineTable({
    postTargetId: v.id("postTargets"),
    organizationId: v.id("organizations"),
    impressions: v.number(),
    reach: v.number(),
    likes: v.number(),
    comments: v.number(),
    shares: v.number(),
    clicks: v.number(),
    saves: v.number(),
    engagementRate: v.number(),
    fetchedAt: v.number(),
  }).index("by_target", ["postTargetId"]),

  inboxThreads: defineTable({
    organizationId: v.id("organizations"),
    socialAccountId: v.id("socialAccounts"),
    platform: v.string(),
    externalThreadId: v.string(),
    type: v.union(
      v.literal("comment"),
      v.literal("dm"),
      v.literal("mention")
    ),
    participantHandle: v.optional(v.string()),
    status: v.union(
      v.literal("open"),
      v.literal("pending"),
      v.literal("resolved")
    ),
    assignedTo: v.optional(v.id("users")),
    sentiment: v.optional(v.string()),
    slaDueAt: v.optional(v.number()),
    subject: v.optional(v.string()),
    lastMessageAt: v.number(),
    unreadCount: v.number(),
    tags: v.array(v.string()),
    crmContactId: v.optional(v.id("crmContacts")),
  })
    .index("by_org_updatedAt", ["organizationId", "lastMessageAt"])
    .index("by_org_status", ["organizationId", "status"]),

  inboxMessages: defineTable({
    threadId: v.id("inboxThreads"),
    organizationId: v.id("organizations"),
    direction: v.union(v.literal("inbound"), v.literal("outbound")),
    body: v.string(),
    externalMessageId: v.optional(v.string()),
    sentBy: v.optional(v.id("users")),
    isAutomated: v.boolean(),
    aiConfidence: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_thread", ["threadId", "createdAt"]),

  crmActivities: defineTable({
    contactId: v.id("crmContacts"),
    organizationId: v.id("organizations"),
    type: v.string(),
    summary: v.string(),
    metadata: v.optional(v.any()),
    createdBy: v.optional(v.id("users")),
    createdAt: v.number(),
  }).index("by_contact", ["contactId", "createdAt"]),

  crmContacts: defineTable({
    organizationId: v.id("organizations"),
    displayName: v.string(),
    email: v.optional(v.string()),
    socialHandles: v.array(
      v.object({ platform: v.string(), handle: v.string() })
    ),
    tags: v.array(v.string()),
    stage: v.string(),
    ownerId: v.optional(v.id("users")),
    notes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org", ["organizationId"])
    .index("by_org_stage", ["organizationId", "stage"]),

  mediaAssets: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    type: v.union(
      v.literal("image"),
      v.literal("video"),
      v.literal("document")
    ),
    mimeType: v.string(),
    storageKey: v.string(),
    cdnUrl: v.string(),
    sizeBytes: v.number(),
    folderId: v.optional(v.id("mediaFolders")),
    tags: v.array(v.string()),
    aiGenerated: v.boolean(),
    createdBy: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_org", ["organizationId"])
    .index("by_folder", ["folderId"]),

  mediaFolders: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    parentId: v.optional(v.id("mediaFolders")),
  }).index("by_org", ["organizationId"]),

  automationRules: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    trigger: v.string(),
    conditions: v.any(),
    actions: v.any(),
    isActive: v.boolean(),
    createdAt: v.number(),
  }).index("by_org", ["organizationId"]),

  replyTemplates: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    body: v.string(),
    shortcut: v.optional(v.string()),
  }).index("by_org", ["organizationId"]),

  postTemplates: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    body: v.string(),
    hashtags: v.optional(v.array(v.string())),
    platforms: v.optional(v.array(v.string())),
    createdBy: v.id("users"),
    createdAt: v.number(),
  }).index("by_org", ["organizationId"]),

  orgInvites: defineTable({
    organizationId: v.id("organizations"),
    email: v.string(),
    role: v.string(),
    token: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("accepted"),
      v.literal("revoked")
    ),
    invitedBy: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_org", ["organizationId"])
    .index("by_token", ["token"])
    .index("by_org_email", ["organizationId", "email"]),

  approvalTokens: defineTable({
    organizationId: v.id("organizations"),
    postId: v.id("posts"),
    token: v.string(),
    expiresAt: v.number(),
    usedAt: v.optional(v.number()),
    createdBy: v.id("users"),
    createdAt: v.number(),
  }).index("by_token", ["token"]),

  analyticsDaily: defineTable({
    organizationId: v.id("organizations"),
    date: v.string(),
    impressions: v.number(),
    engagements: v.number(),
    followers: v.number(),
    postsPublished: v.number(),
    inboxReceived: v.number(),
    inboxReplied: v.number(),
  }).index("by_org_date", ["organizationId", "date"]),

  aiRuns: defineTable({
    organizationId: v.id("organizations"),
    agentType: v.string(),
    input: v.any(),
    output: v.optional(v.any()),
    model: v.string(),
    creditsCharged: v.number(),
    status: v.string(),
    createdBy: v.id("users"),
    createdAt: v.number(),
  }).index("by_org", ["organizationId"]),

  notifications: defineTable({
    userId: v.id("users"),
    organizationId: v.id("organizations"),
    type: v.string(),
    title: v.string(),
    body: v.string(),
    link: v.optional(v.string()),
    read: v.boolean(),
    createdAt: v.number(),
  }).index("by_user_read", ["userId", "read", "createdAt"]),

  auditLogs: defineTable({
    organizationId: v.id("organizations"),
    actorUserId: v.optional(v.id("users")),
    actorType: v.string(),
    action: v.string(),
    resourceType: v.string(),
    resourceId: v.optional(v.string()),
    metadata: v.optional(v.any()),
    createdAt: v.number(),
  }).index("by_org_created", ["organizationId", "createdAt"]),

  subscriptions: defineTable({
    organizationId: v.id("organizations"),
    stripeSubscriptionId: v.string(),
    stripePriceId: v.string(),
    status: v.string(),
    currentPeriodEnd: v.number(),
    cancelAtPeriodEnd: v.boolean(),
  }).index("by_org", ["organizationId"]),

  apiKeys: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    keyHash: v.string(),
    prefix: v.string(),
    scopes: v.array(v.string()),
    lastUsedAt: v.optional(v.number()),
    expiresAt: v.optional(v.number()),
    createdBy: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_org", ["organizationId"])
    .index("by_hash", ["keyHash"]),

  webhookSubscriptions: defineTable({
    organizationId: v.id("organizations"),
    url: v.string(),
    secret: v.string(),
    events: v.array(v.string()),
    isActive: v.boolean(),
    createdAt: v.number(),
  }).index("by_org", ["organizationId"]),

  scheduledReports: defineTable({
    organizationId: v.id("organizations"),
    frequency: v.union(v.literal("weekly"), v.literal("monthly")),
    email: v.string(),
    isActive: v.boolean(),
    lastSentAt: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_org", ["organizationId"]),

  reportSnapshots: defineTable({
    organizationId: v.id("organizations"),
    periodStart: v.string(),
    periodEnd: v.string(),
    summary: v.object({
      impressions: v.number(),
      engagements: v.number(),
      postsPublished: v.number(),
      engagementRate: v.number(),
    }),
    createdAt: v.number(),
  }).index("by_org_created", ["organizationId", "createdAt"]),

  apiRateLimits: defineTable({
    key: v.string(),
    windowStart: v.number(),
    count: v.number(),
  }).index("by_key", ["key"]),

  integrationConnections: defineTable({
    organizationId: v.id("organizations"),
    provider: v.union(
      v.literal("google"),
      v.literal("slack"),
      v.literal("stripe"),
      v.literal("hubspot")
    ),
    accessTokenEnc: v.optional(v.string()),
    refreshTokenEnc: v.optional(v.string()),
    metadata: v.optional(v.any()),
    status: v.union(v.literal("active"), v.literal("revoked")),
    connectedBy: v.id("users"),
    createdAt: v.number(),
  }).index("by_org_provider", ["organizationId", "provider"]),
});
