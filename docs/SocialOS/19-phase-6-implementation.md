# Phase 6 — Scale & Enterprise Plus

## Goals

Complete multi-platform coverage, white-label custom domains, scheduled analytics, video AI, and operational hardening.

## Delivered

### Platform adapters & OAuth

- **TikTok** — `packages/integrations/src/tiktok`, OAuth routes, publish init API (video URL required for live)
- **YouTube** — `packages/integrations/src/youtube`, OAuth with channel pick, upload scaffold
- **X** — PKCE OAuth (`apps/web/lib/pkce.ts`, `/api/oauth/x`) + `exchangeXCode`
- Integrations UI: OAuth buttons for X, TikTok, YouTube

### Custom domains (white-label)

- `organizations.customDomain` + `by_custom_domain` index
- Convex `resolveByDomain` + HTTP `GET /resolve-domain`
- Next.js middleware sets `socialos_org_id` cookie + header
- Org context prefers cookie org on custom hosts
- White-label DNS checklist in settings

### Scheduled analytics reports

- Tables: `scheduledReports`, `reportSnapshots`
- `convex/reports.ts` — schedule CRUD, snapshot generation, weekly/monthly crons
- UI: `/dashboard/analytics/reports`
- Delivery: in-app notifications (email hook ready via `schedule.email`)

### Video AI

- `ai.generateVideoBrief` — hook, script, scenes, CTA
- AI Studio tab: **Video script**

### Operations

- Token expiry cron (`internal.tokens.refreshExpiring`) — marks accounts `expired`
- Adapter unit tests (`packages/integrations/src/registry.test.ts`)
- CI: integration tests + strict lint + Playwright e2e job

### Enterprise

- SSO/SAML setup guide: `/dashboard/settings/sso` (Clerk Enterprise instructions)

## Environment (new)

| Variable | Where | Purpose |
|----------|--------|---------|
| `TIKTOK_CLIENT_KEY` / `SECRET` | Next | TikTok OAuth |
| `X_CLIENT_SECRET` | Next | X PKCE token exchange |
| `CONVEX_SITE_URL` | Next middleware | Custom domain resolution |

## Not in scope

- Resumable YouTube multipart upload (full video pipeline)
- TikTok video hosting / CDN
- Clerk SAML provisioning webhooks (manual role assignment documented)
- Email provider for reports (Resend/SendGrid)

## Key paths

```
packages/integrations/src/tiktok/
packages/integrations/src/youtube/
apps/web/app/api/oauth/x/
convex/reports.ts
convex/tokens.ts
apps/web/middleware.ts
apps/web/app/dashboard/analytics/reports/
```
