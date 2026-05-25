# 3. Convex Architecture

## 3.1 Convex Role in SocialOS

Convex is the **authoritative backend** for:
- Multi-tenant data with indexed queries
- Realtime UI (calendar, inbox, notifications)
- Auth integration via Clerk JWT validation
- Short HTTP actions for webhooks (Stripe, Slack)
- Scheduled functions for lightweight cron
- Actions calling external APIs (with secrets in env)

Heavy/long work is delegated to **Inngest** via `internal` mutations enqueueing events.

## 3.2 Project Layout (Convex)

```
convex/
├── schema.ts                 # All tables + indexes
├── lib/
│   ├── auth.ts               # getAuthUser, requireOrg, requireRole
│   ├── rbac.ts               # Permission checks
│   ├── tenancy.ts            # org context, sub-org resolution
│   └── idempotency.ts
├── organizations/
│   ├── queries.ts
│   └── mutations.ts
├── posts/
│   ├── queries.ts
│   ├── mutations.ts
│   └── publish.ts            # action → adapter
├── calendar/
├── inbox/
├── crm/
├── analytics/
│   └── aggregations.ts       # scheduled rollups
├── integrations/
│   ├── social/
│   ├── google/
│   └── slack/
├── ai/
│   ├── agents.ts
│   ├── tools.ts
│   └── generations.ts
├── billing/
├── media/
├── notifications/
├── audit/
├── http.ts                   # Webhook routes
├── crons.ts
└── _generated/
```

## 3.3 Function Types & Usage

| Type | Use in SocialOS |
|------|-----------------|
| **query** | List calendar, inbox threads, analytics (authz first) |
| **mutation** | Create/update posts, assign inbox, RBAC-safe writes |
| **action** | OAuth token exchange, call OpenAI, upload to R2 (no DB writes — call mutation after) |
| **internalMutation** | Webhook processors, job callbacks |
| **internalAction** | Cross-service orchestration |
| **httpAction** | Stripe, Slack, platform webhooks |
| **scheduled** | Hourly analytics rollup, token refresh sweep |

## 3.4 Auth Pattern

```typescript
// convex/lib/auth.ts (conceptual)
export async function requireOrgMember(ctx, organizationId: Id<"organizations">) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Unauthenticated");
  const member = await ctx.db
    .query("organizationMembers")
    .withIndex("by_org_user", (q) =>
      q.eq("organizationId", organizationId).eq("userId", identity.subject)
    )
    .unique();
  if (!member || member.status !== "active") throw new Error("Forbidden");
  return { identity, member };
}
```

Every public `query`/`mutation` starts with `requireOrgMember` + `requirePermission`.

## 3.5 Realtime Subscriptions

| UI Surface | Convex query | Index |
|------------|--------------|-------|
| Calendar | `posts.listByOrgAndDateRange` | `by_org_scheduledAt` |
| Inbox | `inbox.listThreads` | `by_org_updatedAt` |
| Notifications | `notifications.listUnread` | `by_user_read` |
| Live publish status | `scheduledPosts.get` | primary key |

## 3.6 Actions vs External Jobs

```mermaid
flowchart LR
  M[mutation] -->|enqueue| E[Inngest event]
  E --> W[Worker steps]
  W --> A[Convex internalMutation]
  A --> DB[(Convex DB)]

  M2[mutation] -->|immediate small task| ACT[Convex action]
  ACT --> API[External API]
  ACT --> M3[internalMutation persist]
```

**Use Convex action when**: < 10s, single API call, no complex retry graph  
**Use Inngest when**: publish pipeline, bulk sync, video generation, multi-step

## 3.7 Crons (convex/crons.ts)

| Job | Schedule | Purpose |
|-----|----------|---------|
| `refreshSocialTokens` | Every 6h | Proactive OAuth refresh |
| `rollupAnalytics` | Hourly | Denormalize metrics |
| `slaBreachCheck` | Every 5m | Inbox SLA notifications |
| `purgeExpiredAssets` | Daily | DAM retention |

## 3.8 Environment & Secrets

| Secret | Consumer |
|--------|----------|
| `OPENAI_API_KEY` | AI actions |
| `STRIPE_WEBHOOK_SECRET` | http.ts |
| `ENCRYPTION_KEY` | Token encryption helper |
| Platform app secrets | Integration actions |

Store tokens **encrypted** in `socialAccounts.accessTokenEnc` — decrypt only in actions.

## 3.9 Convex HTTP Routes

| Route | Handler |
|-------|---------|
| `POST /stripe/webhook` | Subscription sync |
| `POST /slack/events` | Slash commands, events |
| `POST /meta/webhook` | Comments, messaging (verify signature) |
| `GET /health` | Uptime probe |

## 3.10 Performance Guidelines

- Paginate inbox and analytics queries (`paginationOpts`)
- Denormalize `platformMetrics` on `posts` for dashboard speed
- Use `by_org_status_scheduledAt` composite indexes for scheduler worker
- Avoid N+1: batch fetch social accounts for calendar view

## 3.11 Testing Strategy

- Convex test harness for mutations with mocked `ctx.auth`
- Contract tests for adapter payload mapping (JSON fixtures)
- Staging Convex deployment for E2E against sandbox APIs
