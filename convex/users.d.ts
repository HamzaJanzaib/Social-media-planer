export declare const current: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    _id: import("convex/values").GenericId<"users">;
    _creationTime: number;
    name?: string;
    avatarUrl?: string;
    createdAt: number;
    clerkId: string;
    email: string;
} | null>>;
/** Provision Convex user row from Clerk identity (call after sign-in). */
export declare const ensure: import("convex/server").RegisteredMutation<"public", {}, Promise<import("convex/values").GenericId<"users">>>;
export declare const myOrganizations: import("convex/server").RegisteredQuery<"public", {}, Promise<({
    role: string;
    membershipId: import("convex/values").GenericId<"organizationMembers">;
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
} | null)[]>>;
//# sourceMappingURL=users.d.ts.map