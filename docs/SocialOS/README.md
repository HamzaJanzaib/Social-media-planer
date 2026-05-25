# SocialOS — AI Social Media Operating System

Enterprise architecture and product documentation for a production-ready multi-tenant SaaS.

## Document Index

| # | Document | Topics |
|---|----------|--------|
| 01 | [Product Requirements](./01-product-requirements.md) | PRD, personas, MVP, KPIs |
| 02 | [System Architecture](./02-system-architecture.md) | High-level design, services, data flow |
| 03 | [Convex Architecture](./03-convex-architecture.md) | Functions, schema, actions, crons |
| 04 | [Data & RBAC](./04-data-rbac-multitenancy.md) | Schema, RBAC, multi-tenant |
| 05 | [AI Agents](./05-ai-agent-architecture.md) | Agent mesh, tools, memory |
| 06 | [Integrations](./06-integrations.md) | Social, Google, Slack |
| 07 | [Content & Scheduling](./07-content-scheduling.md) | Calendar, scheduler, queues |
| 08 | [Inbox & Automation](./08-inbox-comments-crm.md) | Inbox, comments, CRM |
| 09 | [Analytics & Billing](./09-analytics-billing.md) | Metrics, Stripe, plans |
| 10 | [Media & AI Generation](./10-media-ai-generation.md) | DAM, image/video workflows |
| 11 | [Platform Services](./11-platform-services.md) | Notifications, realtime, security, audit |
| 12 | [API & Deployment](./12-api-deployment-ops.md) | REST, deploy, monitoring, scaling |
| 13 | [White-Label & Agency](./13-white-label-agency.md) | Branding, sub-accounts |
| 14 | [Implementation Roadmap](./14-implementation-roadmap.md) | Phases, milestones |
| 15 | [Phase 2 Implementation](./15-phase-2-implementation.md) | Engagement features shipped |
| 16 | [Phase 3 Implementation](./16-phase-3-implementation.md) | Agency, API, publish pipeline |
| 17 | [Phase 4 Implementation](./17-phase-4-implementation.md) | Billing, Sheets, Slack, white-label |

## Quick Reference

- **Stack**: Next.js 15, Convex, Clerk/Auth0, Stripe, Vercel, Cloudflare R2, Upstash Redis, Inngest/Trigger.dev
- **AI**: OpenAI, Anthropic, Replicate/Fal (media), vector store (Convex + optional Pinecone)
- **Primary tenant key**: `organizationId` on all domain tables
