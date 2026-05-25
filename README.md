# SocialOS

AI Social Media Operating System — multi-tenant SaaS for planning, creating, scheduling, and engaging across social platforms.

## Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS
- **Backend**: [Convex](https://convex.dev) (realtime database + functions)
- **Auth**: [Clerk](https://clerk.com) (organizations)
- **Jobs**: Inngest (publish pipeline — Phase 1 stub)
- **Docs**: [`docs/SocialOS/`](docs/SocialOS/README.md)

## Quick start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example apps/web/.env.local
```

Fill in Clerk and Convex values (see [Setup](#setup) below).

### 3. Start Convex

```bash
npx convex dev
```

Follow prompts to create/link a Convex project. Copy the deployment URL into `NEXT_PUBLIC_CONVEX_URL`.

### 4. Configure Clerk for Convex

In Clerk Dashboard → JWT Templates → create **Convex** template.

In Convex Dashboard → Settings → Environment Variables:

- `CLERK_JWT_ISSUER_DOMAIN` = your Clerk Frontend API URL (e.g. `https://xxx.clerk.accounts.dev`)

### 5. Run the web app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```
socialos/
├── apps/web/           # Next.js dashboard
├── convex/             # Backend schema & functions
├── packages/
│   ├── shared/         # Types & Zod schemas
│   └── integrations/ # Social platform adapters
├── inngest/            # Background jobs
└── docs/SocialOS/      # Architecture docs
```

## Setup

| Service | Steps |
|---------|--------|
| **Convex** | `npx convex dev` → create project → set `NEXT_PUBLIC_CONVEX_URL` |
| **Clerk** | Create app → enable Organizations → add keys to `.env.local` |
| **Clerk ↔ Convex** | JWT template named `convex`; set issuer in Convex env |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js dev server |
| `npm run convex:dev` | Start Convex dev sync |
| `npm run build` | Production build |
| `npm run convex:deploy` | Deploy Convex functions |

## Implementation status

### Phase 1 — Foundation ✅
- Monorepo, Convex schema, RBAC, org onboarding, posts/calendar, dashboard shell

### Phase 2 — Engagement ✅
- Unified inbox (threads, replies, AI suggestions, automation)
- CRM lite with industry pipelines
- Analytics dashboard + daily rollup cron
- AI Studio (caption generation)
- Media library (folders + demo assets)
- Automation rules + reply templates in Settings

See [`docs/SocialOS/15-phase-2-implementation.md`](docs/SocialOS/15-phase-2-implementation.md)

### Phase 3 — Platform & Agency ✅
- Agency client workspaces + switcher
- Social connect (demo + Meta OAuth scaffold)
- Publish pipeline (scheduler + publish now)
- REST API v1 + API keys + outbound webhooks
- Inngest publish worker → Convex HTTP

See [`docs/SocialOS/16-phase-3-implementation.md`](docs/SocialOS/16-phase-3-implementation.md)

### Phase 4 — Enterprise & Billing ✅
- Stripe subscriptions (checkout, portal, webhook)
- Plan limits enforcement
- Google Sheets export/import
- Slack publish alerts
- White-label branding
- HIPAA mode + audit log export
- Campaigns management

See [`docs/SocialOS/17-phase-4-implementation.md`](docs/SocialOS/17-phase-4-implementation.md)

### Phase 5 — Production Launch & Hardening ✅
- Real publish pipeline (adapter registry + encrypted tokens)
- Google & LinkedIn OAuth, HubSpot CRM sync
- Stripe webhook signature verification (Next.js → Convex)
- API rate limiting, security headers, notifications center
- Launch center + industry playbooks
- Playwright smoke tests

See [`docs/SocialOS/18-phase-5-implementation.md`](docs/SocialOS/18-phase-5-implementation.md)

### Phase 6 — Scale & Enterprise Plus ✅
- TikTok, YouTube, X (PKCE) adapters + OAuth
- Custom domain routing (middleware + Convex resolver)
- Scheduled analytics reports (weekly/monthly crons)
- Video AI briefs in AI Studio
- Token expiry cron, SSO guide, adapter tests, CI e2e

See [`docs/SocialOS/19-phase-6-implementation.md`](docs/SocialOS/19-phase-6-implementation.md)

### Phase 7 — Team, Workflow & Intelligence ✅
- Team invites, roles, and member management
- Post templates, bulk import, Slack approval links
- Email reports (Resend), OAuth token refresh, metrics sync cron
- Agency client analytics rollup
- Convex media upload, image AI copy

See [`docs/SocialOS/20-phase-7-implementation.md`](docs/SocialOS/20-phase-7-implementation.md)

## License

Proprietary — all rights reserved.
