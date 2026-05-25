# 2. System Architecture

## 2.1 Architecture Principles

1. **Convex as system of record** for operational data + realtime subscriptions
2. **Serverless-first** — minimize ops burden at startup scale
3. **Adapter pattern** for every external social API
4. **Event-driven** side effects (publish, sync, AI) via durable queues
5. **Tenant context everywhere** — no query without `organizationId`

## 2.2 High-Level Diagram

```mermaid
flowchart TB
  subgraph Clients
    WEB[Next.js Web App]
    MOB[Mobile PWA - Phase 2]
    API_CLIENT[REST API Consumers]
  end

  subgraph Edge
    CDN[Cloudflare CDN]
    VCL[Vercel Edge / Middleware]
  end

  subgraph App
    NEXT[Next.js Server]
    CONVEX[Convex Backend]
  end

  subgraph Workers
    INNGEST[Inngest / Trigger.dev]
    AI_WORKER[AI Action Workers]
  end

  subgraph Data
    CONVEX_DB[(Convex DB)]
    R2[Cloudflare R2 - Media]
    REDIS[Upstash Redis - Rate limits]
    VECTOR[(Vector Index)]
  end

  subgraph External
    SOCIAL[Social Platform APIs]
    GOOGLE[Google Workspace APIs]
    SLACK[Slack API]
    STRIPE[Stripe]
    CLERK[Clerk Auth]
    LLM[OpenAI / Anthropic]
    MEDIA_AI[Replicate / Fal]
  end

  WEB --> CDN --> VCL --> NEXT
  API_CLIENT --> NEXT
  NEXT --> CONVEX
  NEXT --> CLERK
  CONVEX --> CONVEX_DB
  CONVEX --> INNGEST
  INNGEST --> SOCIAL
  INNGEST --> AI_WORKER
  AI_WORKER --> LLM
  AI_WORKER --> MEDIA_AI
  CONVEX --> R2
  CONVEX --> REDIS
  CONVEX --> VECTOR
  CONVEX --> GOOGLE
  CONVEX --> SLACK
  NEXT --> STRIPE
```

## 2.3 Service Boundaries

| Service | Responsibility |
|---------|----------------|
| **Web (Next.js)** | UI, SSR, API routes for webhooks, Stripe checkout |
| **Convex** | CRUD, authz, realtime, scheduled functions, internal orchestration |
| **Job Runner (Inngest)** | Long-running publish, inbox sync, bulk AI, retries |
| **Media Pipeline** | Upload → virus scan → transcode → R2 → CDN URL |
| **Integration Adapters** | OAuth, token refresh, platform-specific payloads |

## 2.4 Request Flow — Schedule Post

```mermaid
sequenceDiagram
  participant U as User
  participant UI as Next.js
  participant C as Convex
  participant Q as Inngest
  participant P as Platform API

  U->>UI: Schedule post
  UI->>C: mutation schedulePost
  C->>C: Validate RBAC + plan limits
  C->>C: Insert scheduledPosts (status=scheduled)
  C->>Q: Event post.scheduled
  Note over Q: At fire time
  Q->>C: action publishPost
  C->>P: Create post via adapter
  P-->>C: platformPostId
  C->>C: Update status=published
  C-->>UI: Realtime subscription update
```

## 2.5 Technology Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Frontend | Next.js 15 App Router, React 19, Tailwind, shadcn/ui | Ecosystem, SSR, Vercel deploy |
| Backend | Convex | Realtime, typed schema, server functions |
| Auth | Clerk (orgs) or Auth0 | B2B SSO path |
| Payments | Stripe Billing + Customer Portal | Standard SaaS |
| Jobs | Inngest | Durable steps, cron, fan-out |
| Media | R2 + imgproxy/Cloudflare Images | Cost-effective CDN |
| Cache/Rate limit | Upstash Redis | Token bucket per social account |
| Observability | Axiom/Sentry + Convex dashboard | Unified logs |
| Email | Resend | Transactional |
| Feature flags | LaunchDarkly or Convex table | Gradual rollout |

## 2.6 Deployment Topology

- **Production**: Vercel (web) + Convex Cloud (prod deployment) + Inngest Cloud
- **Staging**: Parallel Convex deployment; sandbox Stripe; test social apps
- **Preview**: Per-PR Vercel preview + Convex preview branches

## 2.7 Data Classification

| Class | Examples | Controls |
|-------|----------|----------|
| Public | Marketing site content | CDN cache |
| Internal | Aggregated analytics | Tenant-scoped |
| Confidential | OAuth tokens, API keys | Encrypted at rest, KMS |
| PII | CRM contacts, DM content | Retention policies, export/delete |

## 2.8 Failure Domains

| Domain | Blast radius | Strategy |
|--------|--------------|----------|
| Convex outage | Full app read/write | Status page; read-only mode message |
| Single platform API | That channel only | Per-adapter circuit breaker |
| AI provider | Generation features | Fallback model; queue retry |
| Job runner | Delayed publish/sync | Convex cron backup for critical jobs |

## 2.9 Cross-Cutting Concerns

- **Idempotency**: `idempotencyKey` on publish, webhook handlers
- **Correlation IDs**: `traceId` from UI → Convex → Inngest → logs
- **Feature flags**: Per-org toggles for beta platforms
