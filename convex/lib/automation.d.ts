import type { Doc } from "../_generated/dataModel";
type RuleConditions = {
    keywords?: string[];
    platforms?: string[];
    sentiment?: string[];
};
type RuleActions = {
    tag?: string;
    autoReply?: {
        templateBody: string;
        maxConfidence?: number;
    };
    createCrmContact?: boolean;
};
export declare function matchesRule(message: string, platform: string, sentiment: string | undefined, conditions: RuleConditions): boolean;
export declare function getActions(actions: RuleActions): RuleActions;
export type { RuleConditions, RuleActions };
export declare function simpleSentiment(text: string): "positive" | "negative" | "neutral";
export declare function suggestReply(inbound: string, templates: Doc<"replyTemplates">[]): {
    body: string;
    confidence: number;
};
//# sourceMappingURL=automation.d.ts.map