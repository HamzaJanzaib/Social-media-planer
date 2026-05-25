# 7. AI Agent Architecture

## 7.1 Design Goals

- **Composable agents** for strategy, writing, engagement, analytics insights
- **Tool-calling** with strict allowlists per role/org plan
- **Human-in-the-loop** for publish and auto-replies
- **Traceable** — every generation linked to `posts.aiMetadata` and audit logs

## 7.2 Agent Mesh

```mermaid
flowchart TB
  subgraph Orchestrator
    O[Planner Agent]
  end
  subgraph Specialists
    S[Strategy Agent]
    W[Writer Agent]
    D[Designer Agent - image/video brief]
    E[Engagement Agent]
    AN[Analyst Agent]
    C[Compliance Agent]
  end
  subgraph Tools
    T1[searchPosts]
    T2[getAnalytics]
    T3[createDraft]
    T4[suggestSchedule]
    T5[suggestReply]
    T6[searchBrandKit]
  end
  O --> S & W & D & E & AN
  W --> C
  S & W & E & AN --> T1 & T2 & T3 & T4 & T5 & T6
```

## 7.3 Agent Definitions

| Agent | Input | Output | Tools |
|-------|-------|--------|-------|
| **Planner** | Goal ("Q2 product launch") | 4-week content plan | calendar, analytics, campaigns |
| **Strategy** | Brand kit, competitors (manual input) | Themes, pillars, posting cadence | analytics, search |
| **Writer** | Brief + platform | Caption variants, hashtags | brand kit, compliance check |
| **Designer** | Brief | Image prompt / storyboard for video | media library |
| **Engagement** | Thread context | Reply suggestions, escalate flag | CRM, past replies |
| **Analyst** | Date range | Narrative insights, anomalies | metrics API |
| **Compliance** | Draft + industry | Risk score, required disclaimers | banned terms list |

## 7.4 Execution Pipeline

```mermaid
sequenceDiagram
  participant UI
  participant C as Convex action
  participant LLM
  participant T as Tools (mutations)

  UI->>C: runAgent(agentId, input)
  C->>C: Load org brand kit + policies
  loop Tool loop max 8
    C->>LLM: messages + tool schemas
    LLM-->>C: tool_call or final
    alt tool_call
      C->>T: execute tool (authz)
      T-->>C: result
    end
  end
  C->>C: Persist aiRun record
  C-->>UI: result + citations
```

## 7.5 Memory Architecture

| Layer | Storage | TTL |
|-------|---------|-----|
| Session | Client + Convex `aiRuns` | 24h |
| Org knowledge | `organizations.brandKit` + `aiKnowledge` table | Permanent |
| RAG | Embeddings per org (`knowledgeChunks`) | Permanent |
| User preferences | `users` settings | Permanent |

**RAG flow**: Upload docs → chunk → embed (OpenAI) → store vector in Convex vector index or Pinecone namespace `org_{id}`.

## 7.6 Prompt Governance

- System prompts versioned in `promptTemplates` table
- Variables: `{{brandVoice}}`, `{{industry}}`, `{{platform}}`
- Regulated verticals inject mandatory disclaimer blocks
- **Banned output filter** post-LLM (regex + moderation API)

## 7.7 Model Routing

| Task | Primary | Fallback |
|------|---------|----------|
| Short captions | gpt-4o-mini | claude-3-5-haiku |
| Long-form / strategy | claude-sonnet | gpt-4o |
| Vision (image brief) | gpt-4o | — |
| Moderation | omni-moderation | — |

## 7.8 Cost Controls

- Deduct `aiCredits` per run from `organizations.usage`
- Hard stop when credits exhausted unless `overageEnabled`
- Cache identical prompts (hash) for 1h

## 7.9 Safety & Compliance

```typescript
// Engagement auto-reply gate
if (suggestedReply.riskScore > 0.3) requireHumanApproval();
if (confidence < org.settings.minAutoReplyConfidence) queueForHuman();
```

## 7.10 aiRuns Schema (add to schema)

```typescript
aiRuns: defineTable({
  organizationId: v.id("organizations"),
  agentType: v.string(),
  input: v.any(),
  output: v.optional(v.any()),
  toolCalls: v.array(v.any()),
  model: v.string(),
  tokensIn: v.number(),
  tokensOut: v.number(),
  creditsCharged: v.number(),
  status: v.string(),
  createdBy: v.id("users"),
  createdAt: v.number(),
}).index("by_org", ["organizationId"]),
```
