# 18–19. Analytics | Subscription & Billing

## 18. Analytics Architecture

### 18.1 Data Pipeline

```mermaid
flowchart LR
  API[Platform Insights APIs] --> ING[Inngest sync_metrics]
  ING --> RAW[postMetrics snapshots]
  RAW --> ROLL[Hourly rollup cron]
  ROLL --> DASH[Dashboard queries]
  ROLL --> EXP[Export Sheets/PDF]
```

### 18.2 Metrics Catalog

| Metric | Level | Source |
|--------|-------|--------|
| impressions, reach | post | Platform API |
| engagement_rate | post | computed |
| follower_count | account | daily snapshot |
| response_time | inbox | computed from threads |
| publishing_velocity | org | count scheduled/published |
| ai_credit_usage | org | usageEvents |

### 18.3 Storage Strategy

- **Hot**: `postMetrics` latest row per `postTargetId` on Convex
- **Warm**: `analyticsDaily` denormalized table by org/account/date
- **Cold** (phase 2): Parquet in R2 for enterprise long retention

```typescript
analyticsDaily: defineTable({
  organizationId: v.id("organizations"),
  socialAccountId: v.optional(v.id("socialAccounts")),
  date: v.string(), // YYYY-MM-DD
  impressions: v.number(),
  engagements: v.number(),
  followers: v.number(),
  postsPublished: v.number(),
}).index("by_org_date", ["organizationId", "date"]),
```

### 18.4 Dashboards

| Dashboard | Audience |
|-----------|----------|
| Overview | KPI cards, trend charts |
| Content | Top posts, format breakdown |
| Audience | Follower growth, active times heatmap |
| Inbox | SLA, volume by platform |
| Campaign | ROI proxy metrics per campaign |
| Agency | Cross-client rollup (permission gated) |

### 18.5 AI Insights (Analyst Agent)

- Weekly narrative: "Reels outperformed static images by 34%"
- Anomaly detection: engagement drop > 2 std dev
- Delivered via in-app + email + Slack

### 18.6 Reporting

- Scheduled PDF (react-pdf) or Google Slides export
- White-label reports for agencies (client logo on PDF)

---

## 19. Subscription & Billing System

### 19.1 Stripe Architecture

```mermaid
flowchart TB
  UI[Checkout / Portal] --> STRIPE[Stripe]
  STRIPE --> WH[Webhook /convex/http/stripe]
  WH --> SUB[subscriptions table]
  WH --> ORG[organizations.planId + limits]
  USAGE[Usage events] --> STRIPE_METER[Stripe Billing Meters]
```

### 19.2 Products

| Stripe Product | Prices | Limits metadata |
|----------------|--------|-----------------|
| Starter | monthly/annual | JSON in price metadata |
| Pro | monthly/annual | |
| Agency | monthly/annual | + client org seats |

### 19.3 Entitlement Enforcement

```typescript
// planDefinitions synced from Stripe
{
  planId: "pro",
  limits: {
    seats: 10,
    socialAccounts: 25,
    scheduledPostsPerMonth: 1500,
    aiCreditsPerMonth: 5000,
    storageGb: 50,
  },
  features: ["inbox", "ai_agents", "slack", "api"],
}
```

Check in: Convex mutations + Next.js middleware for UI gates.

### 19.4 Usage Metering

| Meter | Event |
|-------|-------|
| `ai_credits` | Each aiRun |
| `scheduled_posts` | On schedule (not draft) |
| `storage_bytes` | On media upload |

Report to Stripe via `usageRecords.create` daily batch.

### 19.5 Trials & Coupons

- 14-day trial on Pro; no credit card optional for Starter
- Agency custom contracts: manual `organizations.planOverride`

### 19.6 Dunning

- `invoice.payment_failed` → email + in-app banner
- Grace period 7 days → read-only mode
- Cancel → downgrade data retention notice

### 19.7 Tax & Invoicing

- Stripe Tax enabled for US/EU
- Invoice PDF via Customer Portal
