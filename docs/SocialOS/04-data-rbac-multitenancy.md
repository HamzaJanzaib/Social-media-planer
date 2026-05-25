# 4. Database Schema | 5. RBAC Design | 6. Multi-Tenant SaaS Design

## 4. Database Schema (Convex)

### 4.1 Entity Relationship (Core)

```mermaid
erDiagram
  organizations ||--o{ organizationMembers : has
  organizations ||--o{ socialAccounts : owns
  organizations ||--o{ posts : contains
  organizations ||--o{ campaigns : contains
  organizations ||--o{ inboxThreads : contains
  organizations ||--o{ crmContacts : contains
  organizations ||--o{ mediaAssets : stores
  organizations ||--o{ subscriptions : bills

  users ||--o{ organizationMembers : joins
  posts ||--o{ postTargets : publishes_to
  socialAccounts ||--o{ postTargets : used_by
  posts ||--o{ postMetrics : tracks
  inboxThreads ||--o{ inboxMessages : contains
  crmContacts ||--o{ crmActivities : logs
```

### 4.2 Table Definitions

```typescript
// convex/schema.ts — illustrative full schema

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ─── Tenancy & Users ─────────────────────────────────────
  organizations: defineTable({
    name: v.string(),
    slug: v.string(),
    type: v.union(
      v.literal("business"),
      v.literal("agency"),
      v.literal("client") // sub-org under agency
    ),
    parentOrganizationId: v.optional(v.id("organizations")),
    industry: v.optional(v.string()),
    timezone: v.string(),
    brandKit: v.optional(v.object({
      primaryColor: v.optional(v.string()),
      logoAssetId: v.optional(v.id("mediaAssets")),
      voiceGuidelines: v.optional(v.string()),
    })),
    whiteLabel: v.optional(v.object({
      customDomain: v.optional(v.string()),
      logoUrl: v.optional(v.string()),
      primaryColor: v.optional(v.string()),
      hideSocialOsBranding: v.boolean(),
    })),
    settings: v.object({
      approvalRequired: v.boolean(),
      aiAutoPublish: v.boolean(),
      defaultLocale: v.string(),
    }),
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
    .index("by_parent", ["parentOrganizationId"]),

  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_clerk", ["clerkId"]),

  organizationMembers: defineTable({
    organizationId: v.id("organizations"),
    userId: v.id("users"),
    role: v.string(), // maps to RBAC role keys
    customPermissions: v.optional(v.array(v.string())),
    status: v.union(v.literal("active"), v.literal("invited"), v.literal("suspended")),
    invitedBy: v.optional(v.id("users")),
    createdAt: v.number(),
  })
    .index("by_org", ["organizationId"])
    .index("by_user", ["userId"])
    .index("by_org_user", ["organizationId", "userId"]),

  // ─── Social Accounts ─────────────────────────────────────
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
    status: v.union(v.literal("active"), v.literal("expired"), v.literal("revoked")),
    metadata: v.optional(v.any()),
    connectedBy: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_org", ["organizationId"])
    .index("by_org_platform", ["organizationId", "platform"]),

  // ─── Content ─────────────────────────────────────────────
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
    status: v.union(
      v.literal("idea"),
      v.literal("draft"),
      v.literal("in_review"),
      v.literal("approved"),
      v.literal("scheduled"),
      v.literal("publishing"),
      v.literal("published"),
      v.literal("failed"),
      v.literal("archived")
    ),
    content: v.object({
      body: v.string(),
      hashtags: v.optional(v.array(v.string())),
      link: v.optional(v.string()),
      firstComment: v.optional(v.string()),
    }),
    mediaAssetIds: v.array(v.id("mediaAssets")),
    aiMetadata: v.optional(v.object({
      model: v.string(),
      prompt: v.optional(v.string()),
      generationId: v.optional(v.string()),
    })),
    scheduledAt: v.optional(v.number()),
    publishedAt: v.optional(v.number()),
    timezone: v.string(),
    createdBy: v.id("users"),
    approvedBy: v.optional(v.id("users")),
    approvalNote: v.optional(v.string()),
    idempotencyKey: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org", ["organizationId"])
    .index("by_org_status", ["organizationId", "status"])
    .index("by_org_scheduledAt", ["organizationId", "scheduledAt"])
    .index("by_campaign", ["campaignId"]),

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

  // ─── Inbox ───────────────────────────────────────────────
  inboxThreads: defineTable({
    organizationId: v.id("organizations"),
    socialAccountId: v.id("socialAccounts"),
    platform: v.string(),
    externalThreadId: v.string(),
    type: v.union(v.literal("comment"), v.literal("dm"), v.literal("mention")),
    participantHandle: v.optional(v.string()),
    subject: v.optional(v.string()),
    status: v.union(v.literal("open"), v.literal("pending"), v.literal("resolved")),
    assignedTo: v.optional(v.id("users")),
    sentiment: v.optional(v.string()),
    slaDueAt: v.optional(v.number()),
    lastMessageAt: v.number(),
    unreadCount: v.number(),
    tags: v.array(v.string()),
    crmContactId: v.optional(v.id("crmContacts")),
  })
    .index("by_org_updatedAt", ["organizationId", "lastMessageAt"])
    .index("by_org_status", ["organizationId", "status"])
    .index("by_external", ["socialAccountId", "externalThreadId"]),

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

  // ─── CRM ───────────────────────────────────────────────────
  crmContacts: defineTable({
    organizationId: v.id("organizations"),
    displayName: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    socialHandles: v.array(v.object({
      platform: v.string(),
      handle: v.string(),
    })),
    tags: v.array(v.string()),
    stage: v.string(),
    ownerId: v.optional(v.id("users")),
    lifetimeValue: v.optional(v.number()),
    notes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org", ["organizationId"])
    .index("by_org_stage", ["organizationId", "stage"]),

  crmActivities: defineTable({
    contactId: v.id("crmContacts"),
    organizationId: v.id("organizations"),
    type: v.string(),
    summary: v.string(),
    metadata: v.optional(v.any()),
    createdBy: v.optional(v.id("users")),
    createdAt: v.number(),
  }).index("by_contact", ["contactId", "createdAt"]),

  // ─── Media ─────────────────────────────────────────────────
  mediaAssets: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    type: v.union(v.literal("image"), v.literal("video"), v.literal("document")),
    mimeType: v.string(),
    storageKey: v.string(),
    cdnUrl: v.string(),
    thumbnailUrl: v.optional(v.string()),
    sizeBytes: v.number(),
    width: v.optional(v.number()),
    height: v.optional(v.number()),
    durationSec: v.optional(v.number()),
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

  // ─── AI & Automation ─────────────────────────────────────
  aiAgents: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    type: v.string(),
    systemPrompt: v.string(),
    tools: v.array(v.string()),
    isActive: v.boolean(),
  }).index("by_org", ["organizationId"]),

  automationRules: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    trigger: v.string(),
    conditions: v.any(),
    actions: v.any(),
    isActive: v.boolean(),
  }).index("by_org", ["organizationId"]),

  // ─── Integrations ──────────────────────────────────────────
  integrationConnections: defineTable({
    organizationId: v.id("organizations"),
    provider: v.union(
      v.literal("google"),
      v.literal("slack"),
      v.literal("stripe")
    ),
    accessTokenEnc: v.optional(v.string()),
    refreshTokenEnc: v.optional(v.string()),
    metadata: v.optional(v.any()),
    status: v.string(),
    connectedBy: v.id("users"),
  }).index("by_org_provider", ["organizationId", "provider"]),

  // ─── Billing ───────────────────────────────────────────────
  subscriptions: defineTable({
    organizationId: v.id("organizations"),
    stripeSubscriptionId: v.string(),
    stripePriceId: v.string(),
    status: v.string(),
    currentPeriodEnd: v.number(),
    cancelAtPeriodEnd: v.boolean(),
  }).index("by_org", ["organizationId"]),

  usageEvents: defineTable({
    organizationId: v.id("organizations"),
    eventType: v.string(),
    quantity: v.number(),
    metadata: v.optional(v.any()),
    createdAt: v.number(),
  }).index("by_org_created", ["organizationId", "createdAt"]),

  // ─── Notifications & Audit ───────────────────────────────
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
    action: v.string(),
    resourceType: v.string(),
    resourceId: v.optional(v.string()),
    metadata: v.optional(v.any()),
    ipAddress: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_org_created", ["organizationId", "createdAt"]),

  apiKeys: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    keyHash: v.string(),
    prefix: v.string(),
    scopes: v.array(v.string()),
    lastUsedAt: v.optional(v.number()),
    expiresAt: v.optional(v.number()),
    createdBy: v.id("users"),
  }).index("by_org", ["organizationId"]),
});
```

---

## 5. RBAC Design

### 5.1 Model: Role + Permission + Optional Overrides

```mermaid
flowchart TB
  U[User] --> M[organizationMembers]
  M --> R[Role]
  R --> P[Permissions]
  M --> O[customPermissions override]
  P --> CHECK[requirePermission]
```

### 5.2 System Roles

| Role | Description |
|------|-------------|
| `owner` | Full access, billing, delete org |
| `admin` | All except billing transfer / delete org |
| `strategist` | Calendar, campaigns, analytics, AI |
| `creator` | Drafts, media, submit for review |
| `community_manager` | Inbox, comments, CRM, publish replies |
| `analyst` | Read analytics, export reports |
| `client_reviewer` | Approve/reject only (agency client portal) |
| `viewer` | Read-only |

### 5.3 Permission Matrix (excerpt)

| Permission | owner | admin | strategist | creator | community | analyst | viewer |
|------------|:-----:|:-----:|:----------:|:-------:|:---------:|:-------:|:------:|
| `org:billing` | ✓ | | | | | | |
| `org:members` | ✓ | ✓ | | | | | |
| `posts:create` | ✓ | ✓ | ✓ | ✓ | | | |
| `posts:approve` | ✓ | ✓ | ✓ | | | | ✓ |
| `posts:publish` | ✓ | ✓ | ✓ | | ✓ | | |
| `posts:delete` | ✓ | ✓ | ✓ | | | | |
| `inbox:reply` | ✓ | ✓ | | | ✓ | | |
| `inbox:auto_rules` | ✓ | ✓ | | | ✓ | | |
| `crm:write` | ✓ | ✓ | ✓ | | ✓ | | |
| `analytics:export` | ✓ | ✓ | ✓ | | | ✓ | |
| `integrations:manage` | ✓ | ✓ | | | | | |
| `api_keys:manage` | ✓ | ✓ | | | | | |
| `audit:read` | ✓ | ✓ | | | | | |

### 5.4 Enforcement Layers

1. **Convex mutation/query** — `requirePermission(ctx, orgId, "posts:publish")`
2. **Next.js middleware** — route-level gate for `/settings/billing`
3. **API keys** — scoped permissions subset (e.g. `posts:read`, `posts:schedule`)
4. **Row-level** — all queries filter `organizationId`; sub-org users cannot query parent

### 5.5 Agency Impersonation

- Agency users get `agencyAccess` records linking user → client `organizationId` with role
- Switch workspace UI sets session context `activeOrganizationId`
- Audit log records `impersonationContext` when acting on client org

---

## 6. Multi-Tenant SaaS Design

### 6.1 Tenancy Model

**Shared database, shared schema, tenant discriminator `organizationId` on every domain row.**

```mermaid
flowchart TB
  subgraph Agency Org
    A[agencyOrgId]
    A --> C1[clientOrg 1]
    A --> C2[clientOrg 2]
  end
  C1 --> D1[(Data partition orgId=c1)]
  C2 --> D2[(Data partition orgId=c2)]
```

### 6.2 Hierarchy

| `organizations.type` | `parentOrganizationId` | Billing |
|----------------------|------------------------|---------|
| `agency` | null | Parent Stripe customer |
| `client` | agency org id | Optional pass-through or agency pays |
| `business` | null | Direct Stripe |

### 6.3 Isolation Guarantees

- Convex: **never** accept `organizationId` from client without verifying membership
- API keys bound to single org
- R2 keys prefixed: `org/{organizationId}/...`
- AI prompts inject org-specific brand kit only — no cross-org retrieval (vector namespace per org)

### 6.4 Plan Limits Enforcement

```typescript
// Pseudocode in schedulePost mutation
await assertWithinLimit(org, "scheduled_posts", 1);
await assertWithinLimit(org, "connected_accounts", currentCount);
```

Limits table in Convex `planDefinitions` synced from Stripe product metadata.

### 6.5 Onboarding Flow

1. Sign up → create `users` row
2. Create `organizations` + `organizationMembers` (owner)
3. Stripe checkout or trial
4. Connect social wizard
5. Industry template seeds campaigns + sample calendar

### 6.6 Data Residency (Enterprise)

- Phase 1: US region (Convex + R2)
- Phase 2: EU Convex deployment + regional R2 bucket routing via `organizations.dataRegion`
