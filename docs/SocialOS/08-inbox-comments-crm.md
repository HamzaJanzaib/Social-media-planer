# 15–17. Inbox | Comment Automation | CRM

## 15. Inbox Management System

### 15.1 Unified Inbox Model

All channels normalize to `inboxThreads` + `inboxMessages`.

```mermaid
flowchart LR
  WH[Platform Webhooks] --> N[Normalizer]
  POLL[Polling Sync] --> N
  N --> T[inboxThreads]
  N --> M[inboxMessages]
  T --> UI[Inbox UI]
  M --> UI
```

### 15.2 Sync Strategies

| Platform | Primary | Fallback |
|----------|---------|----------|
| Instagram | Webhooks | Poll every 2m |
| Facebook | Webhooks | Poll |
| LinkedIn | Poll | — |
| X | Streaming/poll | Enterprise webhooks |

### 15.3 Inbox UI Features

- Filters: platform, account, status, assignee, sentiment, tag
- Keyboard shortcuts; canned responses; internal notes (not sent to platform)
- SLA timers: `slaDueAt` computed from `organizations.settings.inboxSlaMinutes`
- Collision detection: `assignedTo` lock with heartbeat

### 15.4 Assignment & Workflow

```mermaid
stateDiagram-v2
  [*] --> open
  open --> pending: assign / reply draft
  pending --> resolved: resolve
  open --> resolved: spam / no reply needed
  resolved --> open: reopen on new inbound
```

### 15.5 Search

- Convex search index on `inboxMessages.body` + participant handle
- Phase 2: Typesense for fuzzy search

---

## 16. Comment Automation System

### 16.1 Rule Engine

```typescript
automationRules: {
  trigger: "inbound_comment",
  conditions: {
    platform: ["instagram"],
    keywords: ["pricing", "hours"],
    sentiment: ["neutral", "positive"],
    followerCountMin: 0,
  },
  actions: [
    { type: "ai_suggest_reply" },
    { type: "auto_reply", templateId: "x", maxPerHour: 10 },
    { type: "tag", value: "lead" },
    { type: "create_crm_contact" },
    { type: "notify_slack" },
  ],
}
```

### 16.2 Automation Pipeline

```mermaid
flowchart TB
  IN[Inbound message] --> EV[Evaluate rules]
  EV --> MOD[Moderation filter]
  MOD --> AI[Engagement Agent]
  AI --> CONF{confidence >= threshold?}
  CONF -->|yes| AUTO[Post reply via adapter]
  CONF -->|no| QUEUE[Human queue]
  AUTO --> AUDIT[auditLogs]
```

### 16.3 Guardrails

- Never auto-reply to negative sentiment below threshold
- Blocklist words in outbound
- Max auto-replies per thread per day
- Regulated industries: `auto_reply` disabled by template

### 16.4 Templates & Variables

`replyTemplates` table with `{{handle}}`, `{{product}}`, `{{booking_link}}`.

---

## 17. CRM Architecture

### 17.1 Scope (CRM Lite)

Not full Salesforce replacement — **social-first relationship tracking**.

### 17.2 Entity Model

```mermaid
erDiagram
  crmContacts ||--o{ crmActivities : has
  crmContacts ||--o{ inboxThreads : linked
  crmContacts }o--|| crmDeals : optional
  crmDeals }o--|| crmPipelines : stage_in
```

### 17.3 Pipeline Defaults

| Industry template | Stages |
|-------------------|--------|
| E-commerce | Lead → Qualified → Cart → Customer → Advocate |
| Real estate | Inquiry → Showing → Offer → Closed |
| Medical | Inquiry → Consult booked → Patient (HIPAA-minimal fields) |

### 17.4 Auto-CRM Triggers

- New DM from unknown handle → create `crmContacts`
- Keyword "pricing" → tag `hot-lead`, assign owner
- Published post high engagement → add contacts from commenters (where API allows)

### 17.5 Activities

| Type | Source |
|------|--------|
| `inbox_reply` | User/agent reply |
| `post_comment` | Synced comment |
| `note` | Manual |
| `deal_stage_change` | Pipeline drag |
| `meeting` | Calendly webhook (phase 2) |

### 17.6 Export & Integrations

- CSV export
- HubSpot/Salesforce sync via Zapier/Make (phase 2 native)

### 17.7 Privacy

- PII fields encrypted optional
- Medical orgs: disable cloud AI on CRM notes (`hipaaMode`)
