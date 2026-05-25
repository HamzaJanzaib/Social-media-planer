import { action, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

export const listRuns = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    return await ctx.db
      .query("aiRuns")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .order("desc")
      .take(20);
  },
});

export const saveRun = mutation({
  args: {
    organizationId: v.id("organizations"),
    agentType: v.string(),
    input: v.any(),
    output: v.any(),
    model: v.string(),
    creditsCharged: v.number(),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new Error("User not found");

    const org = await ctx.db.get(args.organizationId);
    if (!org) throw new Error("Organization not found");

    await ctx.db.patch(args.organizationId, {
      usage: {
        ...org.usage,
        aiCreditsUsed: org.usage.aiCreditsUsed + args.creditsCharged,
      },
      updatedAt: Date.now(),
    });

    return await ctx.db.insert("aiRuns", {
      ...args,
      createdBy: user._id,
      createdAt: Date.now(),
    });
  },
});

export const generateCaption = action({
  args: {
    organizationId: v.id("organizations"),
    topic: v.string(),
    platform: v.string(),
    tone: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<{ caption: string; hashtags: string[] }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const org = await ctx.runQuery(api.organizations.get, {
      organizationId: args.organizationId,
    });

    if (org?.settings.hipaaMode) {
      throw new Error(
        "AI features are disabled in HIPAA mode. Disable HIPAA mode in Compliance settings or use manual content only."
      );
    }

    const brandVoice = org?.brandKit?.voiceGuidelines ?? "professional, friendly";
    const tone = args.tone ?? "engaging";
    const apiKey = process.env.OPENAI_API_KEY;

    let caption: string;
    let model = "template";

    if (apiKey) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: `You write social media captions. Brand voice: ${brandVoice}. Tone: ${tone}. Platform: ${args.platform}. Return JSON: {"caption":"...","hashtags":["..."]}`,
              },
              { role: "user", content: args.topic },
            ],
            response_format: { type: "json_object" },
          }),
        });
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const raw = data.choices?.[0]?.message?.content ?? "{}";
        const parsed = JSON.parse(raw) as { caption?: string; hashtags?: string[] };
        caption = parsed.caption ?? raw;
        model = "gpt-4o-mini";
        const hashtags = parsed.hashtags ?? [];

        await ctx.runMutation(api.ai.saveRun, {
          organizationId: args.organizationId,
          agentType: "writer",
          input: args,
          output: { caption, hashtags },
          model,
          creditsCharged: 10,
          status: "completed",
        });

        return { caption, hashtags };
      } catch {
        // fall through to template
      }
    }

    caption = `✨ ${args.topic}\n\nDiscover more — link in bio. #${args.platform} #socialos`;
    const hashtags = ["#marketing", "#growth", `#${args.platform}`];

    await ctx.runMutation(api.ai.saveRun, {
      organizationId: args.organizationId,
      agentType: "writer",
      input: args,
      output: { caption, hashtags },
      model: "template",
      creditsCharged: 1,
      status: "completed",
    });

    return { caption, hashtags };
  },
});

export const generateVideoBrief = action({
  args: {
    organizationId: v.id("organizations"),
    topic: v.string(),
    durationSeconds: v.optional(v.number()),
    platform: v.optional(v.string()),
  },
  handler: async (
    ctx,
    args
  ): Promise<{
    hook: string;
    script: string;
    scenes: string[];
    cta: string;
    durationSeconds: number;
  }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const org = await ctx.runQuery(api.organizations.get, {
      organizationId: args.organizationId,
    });

    if (org?.settings.hipaaMode) {
      throw new Error("AI features are disabled in HIPAA mode.");
    }

    const duration = args.durationSeconds ?? 30;
    const platform = args.platform ?? "tiktok";
    const brandVoice = org?.brandKit?.voiceGuidelines ?? "energetic, clear";
    const apiKey = process.env.OPENAI_API_KEY;

    let hook: string;
    let script: string;
    let scenes: string[];
    let cta: string;
    let model = "template";

    if (apiKey) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: `You write short-form video scripts. Brand: ${brandVoice}. Platform: ${platform}. Duration ~${duration}s. Return JSON: {"hook":"...","script":"...","scenes":["..."],"cta":"..."}`,
              },
              { role: "user", content: args.topic },
            ],
            response_format: { type: "json_object" },
          }),
        });
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const raw = data.choices?.[0]?.message?.content ?? "{}";
        const parsed = JSON.parse(raw) as {
          hook?: string;
          script?: string;
          scenes?: string[];
          cta?: string;
        };
        hook = parsed.hook ?? `Stop scrolling — ${args.topic}`;
        script = parsed.script ?? args.topic;
        scenes = parsed.scenes ?? [hook, script];
        cta = parsed.cta ?? "Follow for more";
        model = "gpt-4o-mini";
      } catch {
        hook = `Stop scrolling — ${args.topic}`;
        script = `Here's what you need to know about ${args.topic}.`;
        scenes = ["Hook (0-3s)", "Value (3-20s)", "CTA (20-30s)"];
        cta = "Link in bio";
      }
    } else {
      hook = `POV: ${args.topic}`;
      script = `Quick take on ${args.topic} — save this for later.`;
      scenes = ["Hook", "Main point", "CTA"];
      cta = "Follow for part 2";
    }

    await ctx.runMutation(api.ai.saveRun, {
      organizationId: args.organizationId,
      agentType: "video_writer",
      input: args,
      output: { hook, script, scenes, cta },
      model,
      creditsCharged: model === "gpt-4o-mini" ? 15 : 2,
      status: "completed",
    });

    return { hook, script, scenes, cta, durationSeconds: duration };
  },
});

export const generateImageCaption = action({
  args: {
    organizationId: v.id("organizations"),
    imageDescription: v.string(),
    platform: v.optional(v.string()),
  },
  handler: async (
    ctx,
    args
  ): Promise<{ altText: string; caption: string; hashtags: string[] }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const org = await ctx.runQuery(api.organizations.get, {
      organizationId: args.organizationId,
    });
    if (org?.settings.hipaaMode) {
      throw new Error("AI features are disabled in HIPAA mode.");
    }

    const platform = args.platform ?? "instagram";
    const apiKey = process.env.OPENAI_API_KEY;
    let altText: string;
    let caption: string;
    let hashtags: string[] = [];
    let model = "template";

    if (apiKey) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: `Write accessible alt text and a social caption for ${platform}. Return JSON: {"altText":"...","caption":"...","hashtags":["..."]}`,
              },
              { role: "user", content: args.imageDescription },
            ],
            response_format: { type: "json_object" },
          }),
        });
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const parsed = JSON.parse(
          data.choices?.[0]?.message?.content ?? "{}"
        ) as { altText?: string; caption?: string; hashtags?: string[] };
        altText = parsed.altText ?? args.imageDescription;
        caption = parsed.caption ?? args.imageDescription;
        hashtags = parsed.hashtags ?? [];
        model = "gpt-4o-mini";
      } catch {
        altText = args.imageDescription;
        caption = `📸 ${args.imageDescription}`;
        hashtags = ["#social", `#${platform}`];
      }
    } else {
      altText = args.imageDescription;
      caption = `📸 ${args.imageDescription}`;
      hashtags = ["#social", `#${platform}`];
    }

    await ctx.runMutation(api.ai.saveRun, {
      organizationId: args.organizationId,
      agentType: "image_writer",
      input: args,
      output: { altText, caption, hashtags },
      model,
      creditsCharged: model === "gpt-4o-mini" ? 8 : 1,
      status: "completed",
    });

    return { altText, caption, hashtags };
  },
});
