# 23–27. Notifications | Realtime | Security | Audit

## 23. Notification System

### 23.1 Channels

| Channel | Use cases |
|---------|-----------|
| In-app | All events; Convex realtime |
| Email (Resend) | Digests, billing, approval requests |
| Slack | Team alerts, approvals |
| Push (PWA phase 2) | SLA breaches |

### 23.2 Event Catalog

| Event | In-app | Email | Slack |
|-------|:------:|:-----:|:-----:|
| Post published | ✓ | | ✓ |
| Post failed | ✓ | ✓ | ✓ |
| Approval needed | ✓ | ✓ | ✓ |
| Inbox assigned | ✓ | | |
| SLA breach | ✓ | ✓ | ✓ |
| Usage 80% | ✓ | ✓ | |
| Token expiring | ✓ | ✓ | |

### 23.3 Architecture

```mermaid
flowchart TB
  EVT[Domain event] --> ROUTER[Notification router]
  ROUTER --> PREF[User preferences]
  PREF --> INAPP[notifications table]
  PREF --> EMAIL[Resend queue]
  PREF --> SLACK[Slack action]
```

### 23.4 Preferences Schema

```typescript
notificationPreferences: defineTable({
  userId: v.id("users"),
  organizationId: v.id("organizations"),
  channel: v.string(),
  eventType: v.string(),
  enabled: v.boolean(),
}).index("by_user_org", ["userId", "organizationId"]),
```

### 23.5 Batching

- Digest mode: aggregate `inbox` events every 15m unless SLA critical

---

## 25. Realtime Architecture

### 25.1 Primary: Convex Subscriptions

- Client `useQuery` auto-updates on any table change
- No separate WebSocket server to operate

### 25.2 Subscription Map

| Component | Query | Notes |
|-----------|-------|-------|
| Calendar | `posts.listByDateRange` | Debounce drag updates |
| Inbox thread list | `inbox.listThreads` | Pagination + live prepend |
| Active thread | `inbox.getMessages` | |
| Notifications bell | `notifications.unreadCount` | |
| Publish modal | `posts.get` | Status transitions |
| AI generation | `videoGenerations.get` | Progress % |

### 25.3 Presence (Phase 2)

- Convex `presence` component or Liveblocks for "User X viewing thread"

### 25.4 Optimistic Updates

- `useMutation` optimistic local state for reschedule, send reply
- Rollback on mutation error

### 25.5 Fan-Out Scale

- Convex handles fan-out; for agency dashboard with 50 clients use aggregated queries not 50 subscriptions

---

## 26. Security Architecture

### 26.1 Defense in Depth

```mermaid
flowchart TB
  subgraph Edge
    WAF[Cloudflare WAF]
    TLS[TLS 1.3]
  end
  subgraph App
    AUTH[Clerk JWT]
    RBAC[Convex RBAC]
    VAL[Input validation - Zod]
  end
  subgraph Data
    ENC[Token encryption AES-256-GCM]
    SECRETS[Vault env secrets]
  end
  WAF --> TLS --> AUTH --> RBAC --> VAL --> ENC
```

### 26.2 Authentication

- Clerk organizations mapped to `organizations`
- JWT passed to Convex via `ConvexProviderWithClerk`
- Session duration: 7d refresh; MFA for admin roles (Clerk)

### 26.3 Authorization

- Every Convex function: auth + org membership + permission
- API keys: HMAC-signed requests, scoped permissions, IP allowlist (enterprise)

### 26.4 Secrets & Tokens

```typescript
// AES-256-GCM encrypt before store
accessTokenEnc = encrypt(plainToken, ENCRYPTION_KEY);
```

- Key rotation: dual-key decrypt support
- OAuth state parameter CSRF protection

### 26.5 Application Security

| Control | Implementation |
|---------|----------------|
| XSS | React escaping; CSP headers |
| CSRF | SameSite cookies; Convex uses JWT not cookies for API |
| SSRF | Allowlist domains in media import |
| SQL injection | N/A (Convex) |
| Rate limiting | Upstash per IP + per API key |
| File upload | MIME sniff, size cap, ClamAV scan |

### 26.6 Compliance Roadmap

| Standard | Milestone |
|----------|-----------|
| GDPR | Export/delete endpoints |
| SOC 2 Type I | Month 12 |
| HIPAA BAA | Enterprise add-on, dedicated controls |

### 26.7 Dependency Security

- Dependabot, `npm audit`, Snyk in CI
- Pin Convex, Next.js versions

---

## 27. Audit Logging

### 27.1 What to Log

| Category | Actions |
|----------|---------|
| Auth | login, logout, MFA |
| Org | member invite/remove, role change |
| Content | create, approve, publish, delete post |
| Integrations | connect/disconnect social, Google, Slack |
| Billing | plan change, payment |
| Security | API key create/revoke |
| AI | auto-reply sent, agent run |
| Admin | impersonation start/end |

### 27.2 Schema (extended)

```typescript
auditLogs: {
  organizationId,
  actorUserId,
  actorType: "user" | "api_key" | "system" | "agent",
  action,           // e.g. "post.publish"
  resourceType,
  resourceId,
  before: optional, // redacted diff
  after: optional,
  ipAddress,
  userAgent,
  traceId,
  createdAt,
}
```

### 27.3 Retention

| Plan | Retention |
|------|-----------|
| Starter | 30 days |
| Pro | 1 year |
| Enterprise | 7 years export to S3 |

### 27.4 Immutability

- Insert-only table; no update/delete mutations exposed
- Enterprise: stream to SIEM via webhook

### 27.5 PII in Logs

- Redact message bodies in audit; reference `resourceId` only
- HIPAA mode: disable body logging entirely
