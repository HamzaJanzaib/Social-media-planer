# 13–15, 24. Content Calendar | Scheduling Engine | Queue Processing

## 13. Content Calendar System

### 13.1 Views & UX

| View | Data query | Features |
|------|------------|----------|
| Month grid | `posts.by_org_scheduledAt` range | Density dots, drag reschedule |
| Week | Same + hour slots | Timezone display |
| List | Filter by status, platform, campaign | Bulk approve |
| Campaign | `campaigns` + grouped posts | Progress bar |

### 13.2 State Machine

```mermaid
stateDiagram-v2
  [*] --> idea
  idea --> draft
  draft --> in_review: submit
  in_review --> approved: approve
  in_review --> draft: reject
  approved --> scheduled: set time
  scheduled --> publishing: job fires
  publishing --> published: success
  publishing --> failed: error
  failed --> scheduled: retry
  published --> archived
```

### 13.3 Drag-Drop Reschedule

- Optimistic UI update
- `mutation reschedulePost` validates: not in past (unless org allows), permission, conflict detection
- Re-enqueue Inngest job with new `runAt`

### 13.4 AI Gap Fill

- Strategist agent proposes posts for empty slots
- User bulk-accept → creates drafts in `draft` status

### 13.5 Calendar Data Model Extensions

```typescript
calendarViews: defineTable({
  organizationId: v.id("organizations"),
  userId: v.id("users"),
  filters: v.object({
    platforms: v.array(v.string()),
    statuses: v.array(v.string()),
    campaignIds: v.optional(v.array(v.id("campaigns"))),
  }),
  savedName: v.optional(v.string()),
}).index("by_user_org", ["userId", "organizationId"]),
```

---

## 14. Content Scheduling Engine

### 14.1 Components

```mermaid
flowchart LR
  SCH[Scheduler Service] --> Q[Job Queue]
  Q --> DIS[Dispatcher]
  DIS --> AD1[IG Adapter]
  DIS --> AD2[LI Adapter]
  DIS --> AD3[X Adapter]
  DIS --> VAL[Validator]
  SCH --> VAL
```

### 14.2 Scheduling Algorithm

1. **Input**: `postId`, `scheduledAt` (UTC ms), `timezone`, `postTargets[]`
2. **Validate**: plan limits, media specs per platform, caption length
3. **Persist**: `status=scheduled`, `scheduledAt`
4. **Enqueue**: Inngest `post/publish` with `ts = scheduledAt`
5. **Fire**: Worker loads post + decrypts tokens
6. **Publish**: Parallel per target with platform concurrency caps
7. **Complete**: Update `postTargets`, aggregate `posts.status`

### 14.3 Best Time Recommendation

- Historical `postMetrics.engagementRate` by `dayOfWeek` + `hour`
- Store `organizations.settings.useSmartSchedule`
- Suggest top 3 slots; user one-click apply

### 14.4 Idempotency

```typescript
idempotencyKey: `publish:${postId}:${scheduledAt}`
```
Duplicate job delivery → adapter returns existing `platformPostId` or no-op.

### 14.5 First Comment / Thread

- Instagram carousel: ordered `mediaAssetIds`
- LinkedIn document post: separate upload step in adapter
- X thread: `posts.content.threadParts[]` published as chain

### 14.6 Failure & Retry Policy

| Attempt | Delay |
|---------|-------|
| 1 | Immediate |
| 2 | 2 min |
| 3 | 10 min |
| 4 | 1 hour (alert user) |

After max → `failed`, notification + Slack alert.

---

## 24. Queue Processing Architecture

### 24.1 Technology: Inngest

**Event types**
- `post/publish`
- `post/sync_metrics`
- `inbox/sync_account`
- `inbox/process_webhook`
- `ai/generate_image`
- `ai/generate_video`
- `media/transcode`
- `analytics/rollup`
- `billing/report_usage`

### 24.2 Topology

```mermaid
flowchart TB
  subgraph Producers
    CONVEX[Convex mutations]
    WH[Webhooks]
    CRON[Crons]
  end
  subgraph Inngest
    BUS[Event Bus]
    BUS --> W1[publish-worker]
    BUS --> W2[inbox-worker]
    BUS --> W3[ai-media-worker]
    BUS --> W4[analytics-worker]
  end
  subgraph Consumers
    W1 --> API[Social APIs]
    W3 --> FAL[Replicate/Fal]
    W1 --> CV[Convex internal mutations]
  end
  CONVEX --> BUS
  WH --> BUS
  CRON --> BUS
```

### 24.3 Concurrency Controls

```typescript
// Inngest function config
concurrency: [
  { limit: 5, key: "event.data.organizationId" },
  { limit: 2, key: "event.data.socialAccountId" },
],
```

### 24.4 Dead Letter Queue

- Failed events → `jobFailures` table via `onFailure` handler
- Admin UI: retry, dismiss, view stack trace

### 24.5 Priority Queues

| Priority | Event |
|----------|-------|
| High | `inbox/process_webhook` (user waiting) |
| Normal | `post/publish` |
| Low | `analytics/rollup`, `post/sync_metrics` |

### 24.6 Backpressure

- If org exceeds rate: delay job with `step.sleep` + jitter
- Global circuit breaker when platform status page reports incident
