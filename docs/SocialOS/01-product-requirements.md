# 1. Product Requirements Document (PRD)

## 1.1 Vision

**SocialOS** is an AI-native Social Media Operating System that unifies strategy, creation, scheduling, engagement, CRM, analytics, and team workflows into one multi-tenant SaaS. It replaces fragmented tools (Buffer + Canva + HubSpot + spreadsheets) with a single system where AI agents execute repeatable playbooks under human approval.

## 1.2 Problem Statement

| Segment | Pain |
|---------|------|
| SMB / creators | No time for consistent posting; inconsistent brand voice |
| Agencies | Client sprawl, manual reporting, permission chaos |
| E-commerce | Product launches need coordinated multi-channel campaigns |
| Regulated (doctors, RE) | Compliance risk from ad-hoc posting |
| Developers / advocates | API-first scheduling and programmatic content |

## 1.3 Goals & Non-Goals

**Goals**
- End-to-end content lifecycle: ideation → approval → publish → engage → measure
- AI agents with guardrails, audit trails, and human-in-the-loop
- Multi-tenant, RBAC, white-label for agencies
- Real-time inbox and comment automation with escalation
- Native Google Workspace + Slack collaboration

**Non-Goals (v1)**
- Full ad-buy / paid media optimization (integrate later via Meta/Google Ads APIs)
- Native video editing suite (integrate CapCut/Descript links)
- On-premise deployment

## 1.4 Personas

| Persona | Jobs to be done |
|---------|-----------------|
| **Owner / Admin** | Billing, team, integrations, brand settings |
| **Strategist** | Calendar, campaigns, analytics |
| **Creator** | Drafts, assets, AI generation |
| **Community Manager** | Inbox, comments, DMs |
| **Agency PM** | Multi-client dashboards, approvals |
| **Developer** | API keys, webhooks, automation |
| **Compliance** | Audit logs, approval policies |

## 1.5 Core Modules (Product Map)

```mermaid
mindmap
  root((SocialOS))
    Plan
      Content Calendar
      Campaigns
      AI Strategy Agent
    Create
      AI Copy/Image/Video
      DAM
      Google Docs/Sheets
    Publish
      Scheduler
      Multi-platform
      Queue
    Engage
      Unified Inbox
      Comment Automation
      CRM
    Measure
      Analytics
      Reports
      Slack Alerts
    Operate
      RBAC
      Billing
      White-label
```

## 1.6 Functional Requirements

### FR-1 Workspace & Onboarding
- Org creation, industry template (creator, agency, e-commerce, medical, RE)
- Connect social accounts (OAuth per platform)
- Import brand kit (logo, colors, voice guidelines)
- Optional: import existing calendar from CSV/Google Sheet

### FR-2 Content Calendar
- Month/week/day/list views; drag-drop reschedule
- Campaign grouping; color tags; platform filters
- Status workflow: `idea → draft → review → approved → scheduled → published → archived`
- Bulk actions; duplicate week; AI fill gaps

### FR-3 AI Content Studio
- Generate posts per platform constraints (char limits, hashtags)
- Image/video generation with brand-safe prompts
- Variants A/B; tone sliders; compliance checklist for regulated verticals

### FR-4 Scheduling Engine
- Timezone-aware; best-time recommendations
- Retry on API failure; idempotent publish
- First-comment scheduling (Instagram/LinkedIn)

### FR-5 Unified Inbox
- Comments, DMs, mentions across connected accounts
- Assignment, SLA timers, saved replies, sentiment tags
- AI suggested replies; auto-reply rules with confidence thresholds

### FR-6 CRM Lite
- Contact from social handle; notes; tags; deal stages
- Link conversations to opportunities; export to HubSpot (phase 2)

### FR-7 Analytics
- Per-post and aggregate metrics; custom date ranges
- Goals (followers, engagement rate); scheduled PDF/email reports
- Benchmarks by industry template

### FR-8 Integrations
- Google Docs (draft sync), Sheets (bulk import/export), Drive (assets)
- Slack (approvals, alerts, slash commands)
- Webhooks + REST API

### FR-9 Agency & White-Label
- Parent org → client sub-orgs; consolidated billing or pass-through
- Custom domain, logo, email templates
- Client-facing approval links (no login)

### FR-10 Billing
- Stripe subscriptions; usage meters (AI credits, scheduled posts)
- Plan limits enforced at API layer

## 1.7 Non-Functional Requirements

| NFR | Target |
|-----|--------|
| Availability | 99.9% (excluding third-party social APIs) |
| Publish latency | P95 < 60s from scheduled time |
| Inbox sync | Near real-time (< 30s) where APIs allow |
| Multi-tenant isolation | Zero cross-tenant data leakage |
| GDPR | Export/delete org data within 30 days |
| SOC2-ready | Audit logs, encryption, access reviews |

## 1.8 Success Metrics (KPIs)

- **Activation**: ≥3 connected accounts + 1 scheduled post in 7 days
- **Retention**: D30 ≥ 40% for paid
- **AI adoption**: ≥50% of published posts AI-assisted
- **Engagement efficiency**: 30% reduction in inbox response time
- **Agency**: ≥5 client workspaces per agency account

## 1.9 Pricing Tiers (Illustrative)

| Plan | Seats | Social accounts | Scheduled posts/mo | AI credits |
|------|-------|-----------------|-------------------|------------|
| Starter | 2 | 5 | 150 | 500 |
| Pro | 10 | 25 | 1,500 | 5,000 |
| Agency | 25 | 100 | 10,000 | 25,000 |
| Enterprise | Custom | Custom | Custom | Custom |

## 1.10 MVP Scope (Phase 1 — 12 weeks)

1. Auth, org, RBAC (Owner, Editor, Viewer)
2. Connect: Instagram, Facebook, LinkedIn, X
3. Calendar + scheduler + basic queue
4. AI caption generation (1 model)
5. Unified inbox (read + manual reply)
6. Basic analytics dashboard
7. Stripe billing (2 plans)
8. Google Drive asset picker

## 1.11 Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Platform API changes | Abstraction layer + adapter versioning |
| AI hallucination / brand damage | Approval workflows, banned phrases, confidence gates |
| Rate limits | Token buckets per account; queue backoff |
| Agency data isolation | Strict `organizationId` + sub-org hierarchy |

## 1.12 Out of Scope / Future

- TikTok Shop, Pinterest Shopping, WhatsApp Business API
- Influencer marketplace
- Competitive listening at scale (brandwatch-class)
