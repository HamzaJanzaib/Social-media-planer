# 28–32. Folder Structure | API | Deployment | Monitoring | Scaling

## 28. Folder Structure

```
socialos/
├── apps/
│   └── web/                          # Next.js 15
│       ├── app/
│       │   ├── (auth)/               # sign-in, sign-up
│       │   ├── (dashboard)/
│       │   │   ├── calendar/
│       │   │   ├── inbox/
│       │   │   ├── analytics/
│       │   │   ├── media/
│       │   │   ├── crm/
│       │   │   ├── campaigns/
│       │   │   ├── ai-studio/
│       │   │   └── settings/
│       │   ├── api/                  # REST + webhooks proxy
│       │   │   ├── v1/
│       │   │   └── webhooks/
│       │   └── (marketing)/
│       ├── components/
│       │   ├── ui/                   # shadcn
│       │   ├── calendar/
│       │   ├── inbox/
│       │   └── ...
│       ├── lib/
│       │   ├── convex.ts
│       │   ├── api-client.ts
│       │   └── utils.ts
│       └── middleware.ts
├── packages/
│   ├── integrations/                 # Social adapters
│   ├── shared/                         # Types, Zod schemas
│   ├── email-templates/
│   └── config-eslint/
├── convex/                             # Backend (see doc 03)
├── inngest/                            # Job functions
│   ├── client.ts
│   └── functions/
├── docs/
│   └── SocialOS/
├── scripts/
│   ├── seed-industry-templates.ts
│   └── migrate/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
├── turbo.json                          # Monorepo (optional)
├── package.json
└── README.md
```

---

## 29. API Design

### 29.1 Style

- **Primary**: Convex functions for web app (typed, realtime)
- **Public REST**: `/api/v1` for developers, Zapier, agencies

### 29.2 Authentication

| Method | Header |
|--------|--------|
| API Key | `Authorization: Bearer sos_live_xxx` |
| OAuth2 (phase 2) | Bearer access token |

### 29.3 REST Endpoints (v1)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/posts` | List posts (filter status, date) |
| POST | `/posts` | Create draft |
| GET | `/posts/:id` | Get post |
| PATCH | `/posts/:id` | Update |
| POST | `/posts/:id/schedule` | Schedule |
| DELETE | `/posts/:id` | Archive |
| GET | `/social-accounts` | List connected |
| GET | `/inbox/threads` | List threads |
| POST | `/inbox/threads/:id/reply` | Reply |
| GET | `/analytics/overview` | KPIs |
| GET | `/media` | List assets |
| POST | `/media` | Init upload |
| POST | `/webhooks` | Register webhook |

### 29.4 Request/Response Example

```http
POST /api/v1/posts
Authorization: Bearer sos_live_abcd
Content-Type: application/json
X-Organization-Id: org_xxx

{
  "content": { "body": "Launch day!" },
  "targets": ["social_account_id_1"],
  "scheduledAt": "2026-06-01T14:00:00Z",
  "timezone": "America/New_York"
}
```

```json
{
  "id": "post_123",
  "status": "scheduled",
  "scheduledAt": "2026-06-01T14:00:00.000Z"
}
```

### 29.5 Webhooks (Outbound)

| Event | Payload |
|-------|---------|
| `post.published` | post, targets, metrics |
| `post.failed` | post, error |
| `inbox.message.received` | thread, message |

Signature: `HMAC-SHA256` header `X-SocialOS-Signature`.

### 29.6 Rate Limits

| Tier | Requests/min |
|------|--------------|
| Pro | 60 |
| Agency | 300 |
| Enterprise | Custom |

### 29.7 Versioning

- URL prefix `/v1`
- Deprecation header `Sunset: ...` 6 months notice

### 29.8 OpenAPI

- Generate from Zod schemas in `packages/shared`
- Publish at `docs.socialos.com/api`

---

## 30. Deployment Architecture

### 30.1 Environments

| Env | Web | Convex | Inngest | Stripe |
|-----|-----|--------|---------|--------|
| dev | localhost | dev deployment | dev | test |
| staging | staging.socialos.com | staging | staging | test |
| prod | app.socialos.com | prod | prod | live |

### 30.2 CI/CD Pipeline

```mermaid
flowchart LR
  PR[Pull Request] --> CI[Lint + Test + Build]
  CI --> PREV[Vercel Preview]
  CI --> CONVEX_P[Convex Preview Deploy]
  MAIN[Merge main] --> DEPLOY[Vercel Production]
  DEPLOY --> CONVEX_PROD[Convex Prod Push]
  CONVEX_PROD --> INNGEST[Inngest Deploy]
```

### 30.3 Infrastructure as Code

- Vercel project settings in repo
- Convex `npx convex deploy`
- Cloudflare R2 buckets via Terraform (phase 2)

### 30.4 Secrets Management

- Vercel env vars per environment
- Convex dashboard env for actions
- Inngest signing key
- No secrets in repo

### 30.5 Domain & White-Label

- `app.socialos.com` primary
- Agency CNAME → Vercel custom domain + Clerk satellite domains

---

## 31. Monitoring & Observability

### 31.1 Stack

| Tool | Purpose |
|------|---------|
| **Sentry** | Frontend + API errors, release tracking |
| **Axiom / Datadog** | Structured logs, dashboards |
| **Convex Dashboard** | Function latency, failure rates |
| **Inngest Dashboard** | Job success, retries |
| **Better Uptime** | Synthetic checks `/health` |
| **Stripe Dashboard** | Revenue, churn signals |

### 31.2 Golden Signals

| Signal | SLI |
|--------|-----|
| Latency | Convex mutation P95 < 200ms |
| Errors | Error rate < 0.1% |
| Saturation | Inngest queue depth |
| Traffic | Requests/min per org |

### 31.3 Structured Log Fields

```json
{
  "level": "info",
  "traceId": "uuid",
  "organizationId": "org_xxx",
  "userId": "user_xxx",
  "action": "post.publish",
  "durationMs": 450,
  "platform": "instagram"
}
```

### 31.4 Alerts

| Alert | Channel |
|-------|---------|
| Publish failure rate > 5% | PagerDuty |
| Convex function errors spike | Slack #eng |
| Stripe webhook failures | Email |
| API 5xx > 1% | PagerDuty |

### 31.5 Product Analytics

- PostHog or Mixpanel: funnels, feature adoption
- Respect opt-out; no PII in event properties

---

## 32. Scaling Strategy

### 32.1 Growth Phases

| Phase | Users | Focus |
|-------|-------|-------|
| 0–1K orgs | Convex + Vercel scale automatically | Optimize queries, indexes |
| 1K–10K | Job concurrency, adapter pools | Read replicas N/A for Convex |
| 10K+ | Shard heavy workers; consider analytics warehouse | Enterprise isolation |

### 32.2 Horizontal Scaling

- **Web**: Vercel serverless auto-scale
- **Workers**: Inngest concurrency limits per function
- **Media**: R2 unlimited; CDN cache

### 32.3 Database (Convex)

- Index discipline; avoid table scans
- Archive old `inboxMessages` to cold storage after 90d
- Paginate all list endpoints

### 32.4 Caching

| Data | Cache |
|------|-------|
| Plan definitions | 1h in-memory |
| Analytics daily | Query denormalized table |
| Social profile metadata | Redis 15m |

### 32.5 Multi-Region (Enterprise)

- Convex deployment per region (when available)
- R2 geo routing
- Route users via `organizations.dataRegion`

### 32.6 Cost Optimization

- AI: smaller models for drafts, large for final
- Image CDN caching aggressive TTL
- Batch metric sync off-peak

### 32.7 Load Testing

- k6 for REST API
- Simulate 10K scheduled posts/hour in staging
- Chaos: revoke tokens mid-publish
