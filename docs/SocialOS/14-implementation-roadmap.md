# 35. Implementation Roadmap

## 35.1 Team Assumptions (Startup Scale)

| Role | FTE | Phases |
|------|-----|--------|
| Full-stack (Next + Convex) | 2 | All |
| Integrations engineer | 1 | 1–3 |
| AI/ML engineer | 0.5 → 1 | 2–4 |
| Product designer | 0.5 | All |
| DevOps (part-time) | 0.25 | 1, 4 |

## 35.2 Phase Overview

```mermaid
gantt
  title SocialOS Implementation
  dateFormat YYYY-MM
  section Phase 1 MVP
  Foundation           :2026-06, 3M
  section Phase 2 Growth
  Inbox + AI + CRM     :2026-09, 3M
  section Phase 3 Scale
  Agency + API         :2026-12, 3M
  section Phase 4 Enterprise
  White-label + SOC2   :2027-03, 3M
```

## 35.3 Phase 1 — MVP (Months 1–3)

**Goal**: Paid beta with core publish loop.

| Week | Deliverables |
|------|--------------|
| 1–2 | Monorepo, Clerk auth, Convex schema core, org onboarding |
| 3–4 | Meta (IG + FB) OAuth + publish adapter |
| 5–6 | Content calendar UI, schedule mutation, Inngest publish |
| 7–8 | LinkedIn + X adapters |
| 9–10 | AI caption generation, brand kit |
| 11 | Stripe billing (Starter/Pro), plan limits |
| 12 | Beta launch, analytics v0, Drive asset import |

**Exit criteria**
- 50 beta orgs scheduling 500+ posts/week
- Publish success rate > 98%

## 35.4 Phase 2 — Engagement (Months 4–6)

| Deliverable |
|-------------|
| Unified inbox (IG, FB, LinkedIn) |
| Comment automation rules + AI suggestions |
| CRM lite + pipeline templates |
| Google Sheets import/export |
| Slack approvals |
| Analytics dashboards + daily rollup |
| DAM folders + image AI generation |

**Exit criteria**
- Inbox response time metric tracked
- 30% posts use AI assist

## 35.5 Phase 3 — Agency & Platform (Months 7–9)

| Deliverable |
|-------------|
| Agency hierarchy + client orgs |
| REST API v1 + webhooks |
| TikTok + YouTube adapters |
| Video AI workflow v1 |
| Google Docs sync |
| API keys + developer docs |
| Advanced analytics + scheduled reports |

**Exit criteria**
- 10 agency accounts with 5+ clients each
- API traffic > 100K req/month

## 35.6 Phase 4 — Enterprise (Months 10–12)

| Deliverable |
|-------------|
| White-label custom domains |
| SSO (SAML via Clerk) |
| Audit log export + retention tiers |
| SOC 2 prep, penetration test |
| HIPAA mode toggle |
| HubSpot connector |
| Multi-region planning |

**Exit criteria**
- 2 enterprise contracts signed
- SOC 2 Type I audit started

## 35.7 Engineering Milestones Checklist

### Infrastructure
- [ ] CI/CD with preview deploys
- [ ] Staging environment parity
- [ ] Secrets rotation runbook
- [ ] On-call rotation + runbooks

### Security
- [ ] RBAC fully enforced on all mutations
- [ ] Token encryption at rest
- [ ] Webhook signature verification
- [ ] Rate limiting live

### Quality
- [ ] E2E Playwright: schedule → publish (sandbox)
- [ ] Adapter contract tests
- [ ] Load test scheduler at 2x expected peak

## 35.8 Risk Register (Implementation)

| Risk | Phase | Mitigation |
|------|-------|------------|
| Meta app review delay | 1 | Start review week 2 |
| Convex learning curve | 1 | Training, patterns doc |
| AI cost overrun | 2 | Credits + caching |
| Scope creep | All | Strict MVP gate |

## 35.9 Success Gates Between Phases

| Gate | Metric |
|------|--------|
| Phase 1 → 2 | $10K MRR, churn < 8% |
| Phase 2 → 3 | 500 paid orgs |
| Phase 3 → 4 | 50 agency clients, API adoption |
| Phase 4 | Enterprise pipeline $500K ARR |

## 35.10 Post-Launch Iteration Themes

1. **Vertical packs**: Medical, RE, e-commerce playbooks
2. **Paid ads** integration
3. **Mobile app** for inbox approvals
4. **Marketplace** for templates and agents
5. **Partner program** for agencies

---

## Appendix: Key Engineering Decisions Summary

| Decision | Choice | Alternatives considered |
|----------|--------|-------------------------|
| Backend | Convex | Supabase + custom WS, Firebase |
| Jobs | Inngest | BullMQ on ECS, Temporal |
| Auth | Clerk | Auth0, Supabase Auth |
| Media | R2 | S3, Uploadthing |
| AI orchestration | Custom agents + tool calls | LangChain, Vercel AI SDK only |
| Multi-tenant | Shared schema + orgId | DB per tenant (rejected: cost) |

---

*Document version: 1.0 | Product: SocialOS | Generated for startup-scale SaaS build-out.*
