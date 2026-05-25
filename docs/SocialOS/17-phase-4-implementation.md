# Phase 4 — Enterprise & Billing (Implemented)

## Delivered

| Feature | Location |
|---------|----------|
| Stripe checkout & portal | `/api/stripe/checkout`, `/api/stripe/portal` |
| Stripe webhook | Convex `POST /stripe/webhook` |
| Plan limits (Starter/Pro/Agency) | `packages/shared/src/plans.ts`, `convex/lib/plans.ts` |
| Billing UI | `/dashboard/settings/billing` |
| Google Sheets export/import | `convex/integrations.ts`, Integrations page |
| Slack alerts | `settings.slackWebhookUrl`, publish notifications |
| White-label branding | `organizations.whiteLabel`, `/dashboard/settings/white-label` |
| HIPAA mode | Disables AI when enabled, Compliance settings |
| Audit log export | `/dashboard/settings/audit` |
| Campaigns CRUD | `/dashboard/campaigns` |

## Stripe setup

1. Create products/prices in [Stripe Dashboard](https://dashboard.stripe.com)
2. Add to **Next.js** `.env.local`:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PRICE_STARTER=price_...
   STRIPE_PRICE_PRO=price_...
   STRIPE_PRICE_AGENCY=price_...
   ```
3. Add to **Convex** env:
   ```
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```
4. Webhook endpoint: `https://YOUR.convex.site/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.updated`

## Google Sheets (dev)

1. Get OAuth token from Google Cloud Console (Sheets API)
2. Integrations → paste token + Spreadsheet ID → Save
3. Export analytics or import line-separated post bodies

## Slack

1. Create Incoming Webhook in Slack
2. Compliance settings → paste webhook URL
3. Publish events send notifications automatically

## HIPAA mode

Enable in **Compliance** settings — blocks AI Studio caption generation.
