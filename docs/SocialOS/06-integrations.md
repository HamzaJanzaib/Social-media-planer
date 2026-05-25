# 8–12. Integration Layers

## 8. Social Media Integration Layer

### 8.1 Adapter Pattern

```mermaid
classDiagram
  class SocialAdapter {
    <<interface>>
    +authenticate()
    +refreshToken()
    +publishPost(payload)
    +deletePost(id)
    +fetchMetrics(id)
    +fetchInbox(cursor)
    +replyToComment(id, body)
  }
  class InstagramAdapter
  class FacebookAdapter
  class LinkedInAdapter
  class XAdapter
  class TikTokAdapter
  InstagramAdapter ..|> SocialAdapter
  FacebookAdapter ..|> SocialAdapter
  LinkedInAdapter ..|> SocialAdapter
  XAdapter ..|> SocialAdapter
```

### 8.2 Directory Structure

```
packages/integrations/
├── core/
│   ├── types.ts
│   ├── adapter.ts
│   ├── rate-limiter.ts
│   └── errors.ts
├── meta/          # Instagram + Facebook (Graph API)
├── linkedin/
├── x/
├── tiktok/
└── youtube/
```

### 8.3 Platform Matrix (Phase 1–3)

| Platform | Auth | Publish | Schedule | Inbox | Analytics |
|----------|------|---------|----------|-------|-----------|
| Instagram | Meta OAuth | ✓ | ✓ | Comments | ✓ |
| Facebook Page | Meta OAuth | ✓ | ✓ | Comments, DMs | ✓ |
| LinkedIn | OAuth 2.0 | ✓ | ✓ | Comments | ✓ |
| X | OAuth 2.0 PKCE | ✓ | ✓ | Mentions, DMs | ✓ |
| TikTok | OAuth | ✓ | Limited | Phase 3 | ✓ |
| YouTube | Google OAuth | Community posts | Phase 3 | Comments | ✓ |

### 8.4 Token Lifecycle

```mermaid
stateDiagram-v2
  [*] --> active
  active --> expiring: T-7 days
  expiring --> refreshed: cron refresh
  refreshed --> active
  active --> revoked: user disconnect
  expiring --> expired: refresh failed
  expired --> active: user reconnect
```

### 8.5 Webhooks

| Platform | Events |
|----------|--------|
| Meta | comments, mentions, messaging |
| LinkedIn | organization social actions |
| X | Account Activity API (enterprise tier) |

Verify signatures in `convex/http.ts` → `internalMutation` → upsert inbox.

### 8.6 Rate Limiting

- Redis token bucket: `rl:{socialAccountId}:{endpoint}`
- Queue publishes with per-platform concurrency (e.g. Meta 25/hr per user)

### 8.7 Error Taxonomy

| Code | Retry | User message |
|------|-------|--------------|
| `RATE_LIMITED` | Yes, backoff | Post delayed |
| `TOKEN_EXPIRED` | No | Reconnect account |
| `POLICY_VIOLATION` | No | Edit content |
| `TRANSIENT` | Yes, 3x | Publishing… |

---

## 9. Google Docs Integration

**Use case**: Sync long-form drafts; collaborative editing; export to post.

| Feature | Implementation |
|---------|----------------|
| OAuth | Google Workspace scope `documents.readonly` / `documents` |
| Link doc | Store `googleDocId` on `posts.externalRefs` |
| Import | Action: fetch doc → plain text + heading structure → split into thread/carousel |
| Live sync | Optional webhook via Drive push notifications → poll doc revision |
| Export | Generate post variants → append to Doc as new section (optional) |

**Flow**
1. User picks Doc via Google Picker (frontend)
2. `integrationConnections` stores refresh token
3. `actions/google/importDoc` → mutation creates `posts` draft per section

---

## 10. Google Sheets Integration

| Feature | Implementation |
|---------|----------------|
| Bulk import | Sheet columns: `date, platform, caption, media_url, status` |
| Validation | Zod schema before bulk insert |
| Export analytics | Scheduled job writes rows to Sheet via Sheets API |
| Templates | Agency "content matrix" template IDs |

**Cron**: Nightly `exportAnalyticsToSheet` for orgs with `settings.sheetsExportId`.

---

## 11. Google Drive Integration

| Feature | Implementation |
|---------|----------------|
| Asset picker | Google Picker → copy file to R2 via action |
| Folder watch | Drive push → import new files to `mediaAssets` |
| Permissions | Read-only scope default; write for export folder only |

**Media pipeline**: Drive file → download stream → virus scan → R2 `org/{id}/assets/{uuid}` → Convex record.

---

## 12. Slack Integration

### 12.1 Capabilities

| Feature | Type |
|---------|------|
| Approval requests | Interactive message + buttons |
| Publish failures | Channel alert |
| Daily digest | Scheduled |
| `/socialos schedule` | Slash command |
| Unread inbox SLA | Alert |

### 12.2 Architecture

```mermaid
sequenceDiagram
  participant C as Convex
  participant S as Slack API
  participant U as User in Slack

  C->>S: chat.postMessage(blocks, actions)
  U->>S: clicks Approve
  S->>C: HTTP webhook interaction
  C->>C: Verify signing secret
  C->>C: mutation approvePost
  C->>S: update message
```

### 12.3 OAuth Scopes

`chat:write`, `commands`, `incoming-webhook`, `channels:read`, `users:read`

### 12.4 Mapping

`integrationConnections` where `provider=slack` stores `teamId`, `defaultChannelId`, `botTokenEnc`.
