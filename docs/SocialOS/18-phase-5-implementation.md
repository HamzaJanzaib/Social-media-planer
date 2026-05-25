# Phase 5 — Production Launch & Hardening

## Goals

Ship production-ready publish, security, OAuth, and launch tooling on top of Phases 1–4.

## Delivered

### Real publish pipeline

- `convex/publish.ts` — `internal.publish.run` action loads targets, decrypts tokens, calls `@socialos/integrations` adapters
- Adapter registry: Meta (Facebook/Instagram), LinkedIn, X; stubs for TikTok/YouTube/Pinterest
- Scheduler and Inngest callback invoke the action (not inline stub IDs)

### Security

- `convex/lib/encrypt.ts` — AES-GCM token encryption (`ENCRYPTION_KEY` hex, 32 bytes)
- Social + Google + HubSpot tokens encrypted at connect
- API rate limiting: 120 req/min per API key (`apiRateLimits` table)
- Next.js security headers (X-Frame-Options, nosniff, etc.)
- Stripe webhook: signature verified in `apps/web/app/api/stripe/webhook` → Convex `/billing/webhook`

### OAuth

- Google OAuth for Sheets (`/api/oauth/google`)
- LinkedIn OAuth (`/api/oauth/linkedin`)
- Meta OAuth unchanged (Phase 3)

### Integrations

- HubSpot connector: connect token + `syncContacts` action
- Google connect via OAuth HTTP callback (`/oauth/google-connect`)

### Product

- Notifications center (`/dashboard/notifications`)
- Launch center checklist + industry playbooks (`/dashboard/launch`)
- Industry playbooks in `packages/shared/src/playbooks.ts`

### Quality

- Playwright smoke tests (`e2e/smoke.spec.ts`)

## Environment (new)

| Variable | Where | Purpose |
|----------|--------|---------|
| `ENCRYPTION_KEY` | Convex | 64-char hex (32 bytes) for token encryption |
| `BILLING_CALLBACK_SECRET` | Next + Convex | Stripe webhook forward auth |
| `GOOGLE_CLIENT_ID` / `SECRET` | Next | Google OAuth |
| `LINKEDIN_CLIENT_ID` / `SECRET` | Next + Convex | LinkedIn OAuth + publish |
| `HUBSPOT_CLIENT_ID` | Convex | Live HubSpot sync (optional) |

## Not in scope (future)

- X OAuth PKCE flow (adapter ready; OAuth route can be added)
- TikTok/YouTube live publish
- SSO/SAML, custom domain middleware
- Upstash Redis rate limits (DB-backed limiter used instead)

## Key paths

```
convex/publish.ts
convex/notifications.ts
convex/rateLimit.ts
convex/hubspot.ts
convex/playbooks.ts
packages/integrations/src/registry.ts
apps/web/app/api/stripe/webhook/route.ts
apps/web/app/dashboard/launch/page.tsx
```
