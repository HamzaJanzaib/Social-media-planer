export declare const get: import("convex/server").RegisteredQuery<"public", {
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<{
    _id: import("convex/values").GenericId<"organizations">;
    _creationTime: number;
    parentOrganizationId?: import("convex/values").GenericId<"organizations">;
    industry?: string;
    brandKit?: {
        primaryColor?: string;
        logoAssetId?: import("convex/values").GenericId<"mediaAssets">;
        voiceGuidelines?: string;
    };
    stripeCustomerId?: string;
    planId?: string;
    type: "business" | "agency" | "client";
    name: string;
    slug: string;
    timezone: string;
    settings: {
        inboxSlaMinutes?: number;
        minAutoReplyConfidence?: number;
        approvalRequired: boolean;
        aiAutoPublish: boolean;
        defaultLocale: string;
    };
    usage: {
        scheduledPostsThisMonth: number;
        aiCreditsUsed: number;
    };
    createdAt: number;
    updatedAt: number;
} | null>>;
export declare const create: import("convex/server").RegisteredMutation<"public", {
    type?: "business" | "agency" | "client";
    industry?: string;
    timezone?: string;
    name: string;
}, Promise<import("convex/values").GenericId<"organizations">>>;
export declare const updateSettings: import("convex/server").RegisteredMutation<"public", {
    timezone?: string;
    approvalRequired?: boolean;
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<void>>;
//# sourceMappingURL=organizations.d.ts.map