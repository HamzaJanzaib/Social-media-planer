# Phase 3 — Agency & Platform (Implemented)

## Delivered

| Feature | Location |
|---------|----------|
| Agency client workspaces | `convex/agency.ts`, `/dashboard/agency` |
| Social account connect (demo + Meta OAuth) | `convex/socialAccounts.ts`, `/dashboard/settings/integrations` |
| Publish pipeline | `convex/publish.ts`, Convex `scheduler.runAt` |
| Schedule with account targets | `posts.schedule`, calendar UI |
| Publish now | `posts.publishNow` |
| REST API v1 | Convex HTTP: `GET/POST /api/v1/posts` |
| API keys | `convex/apiKeys.ts`, Developer settings |
| Outbound webhooks | `convex/webhooks.ts` |
| Inngest → Convex publish | `inngest/functions/publish-post.ts` |
| Meta OAuth routes | `/api/oauth/meta` |
| Meta adapter (stub + Graph API) | `packages/integrations/src/meta` |

## Environment variables

**Convex Dashboard**
- `PUBLISH_CALLBACK_SECRET` — secures `POST /publish/execute`
- `OAUTH_CALLBACK_SECRET` — secures `POST /oauth/connect`
- `META_APP_ID` / `META_APP_SECRET` — optional, for real Meta OAuth

**Next.js (`apps/web/.env.local`)**
- `NEXT_PUBLIC_APP_URL` — e.g. `http://localhost:3000`
- `META_APP_ID` / `META_APP_SECRET`
- `CONVEX_SITE_URL` — from `.env.local` (e.g. `https://xxx.convex.site`)
- `OAUTH_CALLBACK_SECRET` — same as Convex
- `PUBLISH_CALLBACK_SECRET` — same as Convex

## Try it

1. **Integrations** → Demo connect Instagram/Facebook
2. **Calendar** → Create draft → Approve → **Schedule** or **Publish now**
3. **Agency** → Convert workspace → Add client → Switch client
4. **Developer API** → Create API key → `curl`:

```bash
curl -H "Authorization: Bearer sos_live_..." \
  https://YOUR.convex.site/api/v1/posts
```

## API base URL

Your Convex **site** URL (not `.cloud`):

`https://adept-lynx-897.convex.site` (see `CONVEX_SITE_URL` in `.env.local`)

## Phase 4 (next)

- Stripe billing
- White-label domains
- Google Sheets / Slack
- TikTok / YouTube live adapters
