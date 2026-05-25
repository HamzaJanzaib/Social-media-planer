# Phase 2 — Engagement (Implemented)

## Delivered

| Feature | Location |
|---------|----------|
| Unified inbox UI | `apps/web/app/dashboard/inbox/` |
| Inbox replies, resolve, AI suggestions | `convex/inbox.ts` |
| Comment/message automation | `convex/lib/automation.ts`, `convex/automation.ts` |
| Automation rules + reply templates | Settings page |
| CRM lite + industry pipelines | `convex/crm.ts`, `packages/shared/src/crm.ts` |
| Analytics dashboard + daily rollup | `convex/analytics.ts`, cron |
| AI caption generation | `convex/ai.ts`, AI Studio page |
| Media folders + assets | `convex/media.ts`, Media page |
| Demo seed data | `convex/seed.ts` → "Load demo data" in Inbox |

## Try it

1. Run `npx convex dev` and `npm run dev`
2. Open **Inbox** → click **Load demo data**
3. Open a thread → use **AI suggestion** → send reply
4. Check **CRM** for auto-created leads from pricing messages
5. **AI Studio** → generate a caption (set `OPENAI_API_KEY` in Convex for GPT)
6. **Analytics** → metrics after rollup (seed triggers one rollup)

## Still Phase 3

- Live social OAuth + webhook sync
- Google Sheets / Slack
- R2 media upload
- Stripe billing
