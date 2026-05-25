# 33–34. White-Label | Agency Management

## 33. White-Label Architecture

### 33.1 Capabilities

| Feature | Implementation |
|---------|----------------|
| Custom domain | `agency.clientsite.com` → Vercel domain + SSL |
| Logo & colors | `organizations.whiteLabel` + CSS variables |
| Email branding | Resend templates with agency assets |
| Hide SocialOS branding | `hideSocialOsBranding` flag |
| Login page | Clerk branding per org |
| Client portal | `/portal/approve/:token` magic links |

### 33.2 Architecture

```mermaid
flowchart TB
  DNS[Client CNAME] --> VERCEL[Vercel]
  VERCEL --> MW[middleware.ts]
  MW --> RESOLVE[Resolve org by hostname]
  RESOLVE --> THEME[Inject whiteLabel theme]
  THEME --> APP[Next.js App]
```

### 33.3 Middleware Host Resolution

```typescript
// middleware.ts (conceptual)
const host = request.headers.get("host");
const org = await resolveOrgByCustomDomain(host);
if (org?.whiteLabel) {
  headers.set("x-org-id", org._id);
  // redirect unauthenticated to branded login
}
```

### 33.4 Email Templates

- Variables: `{{agencyName}}`, `{{logoUrl}}`, `{{primaryColor}}`
- Stored per parent agency org

### 33.5 Pricing

- White-label included in Agency tier+
- Enterprise: full custom ToS, dedicated support

### 33.6 Limitations

- Mobile apps (phase 2) use deep links to custom domain
- Platform OAuth redirect URIs still registered to SocialOS app (Meta requirement) — display agency name in consent screen where possible

---

## 34. Agency Management Features

### 34.1 Hierarchy

```mermaid
flowchart TB
  AG[Agency Organization]
  AG --> TEAM[Agency team members]
  AG --> C1[Client Org A]
  AG --> C2[Client Org B]
  C1 --> SA[Social accounts]
  C2 --> SB[Social accounts]
  TEAM -->|switch workspace| C1
  TEAM -->|switch workspace| C2
```

### 34.2 Agency Dashboard

| Widget | Description |
|--------|-------------|
| Client list | Status, plan, last activity |
| Approvals queue | Cross-client pending posts |
| Aggregate analytics | Rollup metrics |
| Health | Token expiring, failed posts |
| Billing | MRR per client or consolidated |

### 34.3 Client Onboarding

1. Agency creates client org (`type: client`, `parentOrganizationId`)
2. Invite client reviewer OR share magic approval links
3. Connect client's social accounts (agency does it or client self-serve)
4. Apply industry template

### 34.4 Permissions

| Role | Agency org | Client org |
|------|------------|------------|
| Agency owner | Full | Admin on all clients |
| Account manager | View billing | Admin on assigned clients |
| Strategist | — | Editor on assigned |
| Client reviewer | — | Approve only |

`agencyClientAccess` table:

```typescript
agencyClientAccess: defineTable({
  agencyOrganizationId: v.id("organizations"),
  clientOrganizationId: v.id("organizations"),
  userId: v.id("users"),
  role: v.string(),
}).index("by_agency_user", ["agencyOrganizationId", "userId"]),
```

### 34.5 Billing Models

| Model | Description |
|-------|-------------|
| Agency pays | One Stripe sub; client orgs are seats |
| Client pays | Stripe customer per client org |
| Markup | Agency sets retail price externally |

### 34.6 Reporting

- Scheduled white-label PDF per client
- Bulk export all clients to master Google Sheet

### 34.7 Isolation Guarantees

- Client users never see other clients
- Agency users see only assigned clients unless `agency:all_clients` permission
