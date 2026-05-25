import type { Doc } from "../_generated/dataModel";

type RuleConditions = {
  keywords?: string[];
  platforms?: string[];
  sentiment?: string[];
};

type RuleActions = {
  tag?: string;
  autoReply?: { templateBody: string; maxConfidence?: number };
  createCrmContact?: boolean;
};

export function matchesRule(
  message: string,
  platform: string,
  sentiment: string | undefined,
  conditions: RuleConditions
): boolean {
  if (conditions.platforms?.length && !conditions.platforms.includes(platform)) {
    return false;
  }
  if (conditions.sentiment?.length) {
    const s = sentiment ?? "neutral";
    if (!conditions.sentiment.includes(s)) return false;
  }
  if (conditions.keywords?.length) {
    const lower = message.toLowerCase();
    if (!conditions.keywords.some((k) => lower.includes(k.toLowerCase()))) {
      return false;
    }
  }
  return true;
}

export function getActions(actions: RuleActions): RuleActions {
  return actions ?? {};
}

export type { RuleConditions, RuleActions };

export function simpleSentiment(text: string): "positive" | "negative" | "neutral" {
  const lower = text.toLowerCase();
  const negative = ["bad", "terrible", "awful", "hate", "worst", "angry", "refund"];
  const positive = ["love", "great", "awesome", "thanks", "thank you", "amazing", "best"];
  if (negative.some((w) => lower.includes(w))) return "negative";
  if (positive.some((w) => lower.includes(w))) return "positive";
  return "neutral";
}

export function suggestReply(
  inbound: string,
  templates: Doc<"replyTemplates">[]
): { body: string; confidence: number } {
  const lower = inbound.toLowerCase();
  if (lower.includes("price") || lower.includes("pricing")) {
    const t = templates.find((x) => x.name.toLowerCase().includes("pricing"));
    if (t) return { body: t.body, confidence: 0.9 };
    return {
      body: "Thanks for your interest! We'll send pricing details shortly.",
      confidence: 0.75,
    };
  }
  if (lower.includes("hour") || lower.includes("open")) {
    return {
      body: "We're available Mon–Fri, 9am–5pm. How can we help?",
      confidence: 0.8,
    };
  }
  const defaultT = templates[0];
  if (defaultT) return { body: defaultT.body, confidence: 0.6 };
  return {
    body: "Thanks for reaching out! A team member will reply soon.",
    confidence: 0.5,
  };
}
