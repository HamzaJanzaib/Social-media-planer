# Phase 7 — Team, Workflow & Intelligence

## Goals

Operational workflows for teams: invites, templates, Slack approvals, email reports, metrics sync, and agency rollups.

## Delivered

### Team management

- `orgInvites` table + `convex/members.ts`
- Invite by email, copy invite link (`/onboarding?invite=token`)
- Accept invite on sign-in / onboarding
- Role updates, member suspend, invite revoke
- UI: `/dashboard/settings/team`

### Content workflow

- **Post templates** — save, apply to new drafts (`/dashboard/templates`)
- **Bulk import** — CSV-style lines on Calendar
- **Slack approvals** — `approvalTokens` + public `/approve/[token]` page
- Slack message with Approve button when “Slack approve” is used

### Intelligence & ops

- **Email reports** — Resend API in `reports.sendEmail` (when `RESEND_API_KEY` set)
- **OAuth token refresh** — daily cron for X/YouTube refresh tokens
- **Post metrics sync** — daily cron updates published post metrics (simulated until platform APIs)
- **Agency rollup** — `/dashboard/agency/analytics` cross-client KPIs

### Media & AI

- **Convex file upload** — `generateUploadUrl` + `saveUploadedAsset` on Media page
- **Image AI** — alt text + caption tab in AI Studio

## Environment (new)

| Variable | Where | Purpose |
|----------|--------|---------|
| `RESEND_API_KEY` | Convex | Email report delivery |
| `RESEND_FROM_EMAIL` | Convex | Sender address (verified domain) |
| `NEXT_PUBLIC_APP_URL` | Next + Convex | Approval & invite links in Slack |

## Not in scope

- Clerk Organizations native invites (custom invite flow used)
- Real platform metrics APIs (cron simulates growth)
- Resend templates / open tracking

## Key paths

```
convex/members.ts
convex/templates.ts
convex/approvals.ts
convex/metrics.ts
apps/web/app/approve/[token]/page.tsx
apps/web/app/dashboard/settings/team/page.tsx
apps/web/app/dashboard/templates/page.tsx
apps/web/app/dashboard/agency/analytics/page.tsx
```
