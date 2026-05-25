# 20–22. Media Asset Management | AI Image | AI Video

## 20. Media Asset Management System (DAM)

### 20.1 Architecture

```mermaid
flowchart TB
  UP[Upload UI] --> PRE[Presigned URL - R2]
  PRE --> R2[(Cloudflare R2)]
  R2 --> TR[Transcode / Thumbnail]
  TR --> CV[Convex mediaAssets]
  CV --> CDN[CDN URL]
  GD[Google Drive] --> IMP[Import action] --> R2
```

### 20.2 Features

| Feature | Implementation |
|---------|----------------|
| Folders | `mediaFolders` tree |
| Tags | Auto-tag via vision API optional |
| Search | By name, tag, mime |
| Versions | `mediaAssetVersions` (phase 2) |
| Usage rights | `license`, `expiresAt` fields |
| Transform | imgproxy: resize, crop for platform specs |

### 20.3 Platform Spec Presets

| Platform | Image | Video |
|----------|-------|-------|
| Instagram feed | 1080×1080, 4:5 | 1080×1920, <90s |
| LinkedIn | 1200×627 | <10min |
| X | 1600×900 | <140s |

Validator runs at schedule time.

### 20.4 Storage Quotas

- Sum `mediaAssets.sizeBytes` per org
- Block upload at 100% with upgrade CTA

---

## 21. AI Image Generation Workflow

### 21.1 Flow

```mermaid
sequenceDiagram
  participant U as User
  participant C as Convex
  participant Q as Inngest
  participant F as Fal/Replicate
  participant R2 as R2

  U->>C: requestImageGeneration(prompt, style)
  C->>C: Charge credits, create generation job
  C->>Q: ai/generate_image
  Q->>F: flux-schnell / SDXL
  F-->>Q: image URL
  Q->>R2: copy to org bucket
  Q->>C: create mediaAssets + link to post
  C-->>U: realtime update
```

### 21.2 Prompt Construction

```
[Brand kit colors/fonts summary]
[Industry: e-commerce]
[Subject from user prompt]
[Negative prompts from org policy]
[Aspect ratio for target platform]
```

### 21.3 Safety

- Provider safety filters
- NSFW classifier before save
- Watermark optional for trial plans

### 21.4 Edits (Phase 2)

- Inpainting, background removal, brand overlay template

---

## 22. AI Video Generation Workflow

### 22.1 Flow

```mermaid
flowchart TB
  B[Brief from Writer/Designer Agent] --> S[Storyboard JSON]
  S --> GEN[Generate clips - Runway/Pika via API]
  GEN --> MERGE[FFmpeg merge - worker]
  MERGE --> VO[Optional TTS voiceover]
  VO --> R2[Upload to R2]
  R2 --> POST[Attach to post draft]
```

### 22.2 Storyboard Schema

```json
{
  "scenes": [
    { "durationSec": 5, "visualPrompt": "...", "textOverlay": "..." },
    { "durationSec": 5, "visualPrompt": "..." }
  ],
  "aspectRatio": "9:16",
  "music": "upbeat_corporate_01"
}
```

### 22.3 Processing

- Long-running Inngest function with `step.run` per scene
- Progress UI via `videoGenerations.status` realtime field
- Max duration limits per plan (e.g. 30s Starter, 90s Pro)

### 22.4 Cost

- Higher credit multiplier than images
- Preview low-res before final render
