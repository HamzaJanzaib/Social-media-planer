export declare const list: import("convex/server").RegisteredQuery<"public", {
    status?: "idea" | "draft" | "in_review" | "approved" | "scheduled" | "publishing" | "published" | "failed" | "archived";
    limit?: number;
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<{
    _id: import("convex/values").GenericId<"posts">;
    _creationTime: number;
    campaignId?: import("convex/values").GenericId<"campaigns">;
    title?: string;
    scheduledAt?: number;
    publishedAt?: number;
    approvedBy?: import("convex/values").GenericId<"users">;
    idempotencyKey?: string;
    timezone: string;
    createdAt: number;
    updatedAt: number;
    organizationId: import("convex/values").GenericId<"organizations">;
    status: "idea" | "draft" | "in_review" | "approved" | "scheduled" | "publishing" | "published" | "failed" | "archived";
    content: {
        hashtags?: string[];
        link?: string;
        firstComment?: string;
        body: string;
    };
    mediaAssetIds: import("convex/values").GenericId<"mediaAssets">[];
    createdBy: import("convex/values").GenericId<"users">;
}[]>>;
export declare const listByDateRange: import("convex/server").RegisteredQuery<"public", {
    organizationId: import("convex/values").GenericId<"organizations">;
    startAt: number;
    endAt: number;
}, Promise<{
    _id: import("convex/values").GenericId<"posts">;
    _creationTime: number;
    campaignId?: import("convex/values").GenericId<"campaigns">;
    title?: string;
    scheduledAt?: number;
    publishedAt?: number;
    approvedBy?: import("convex/values").GenericId<"users">;
    idempotencyKey?: string;
    timezone: string;
    createdAt: number;
    updatedAt: number;
    organizationId: import("convex/values").GenericId<"organizations">;
    status: "idea" | "draft" | "in_review" | "approved" | "scheduled" | "publishing" | "published" | "failed" | "archived";
    content: {
        hashtags?: string[];
        link?: string;
        firstComment?: string;
        body: string;
    };
    mediaAssetIds: import("convex/values").GenericId<"mediaAssets">[];
    createdBy: import("convex/values").GenericId<"users">;
}[]>>;
export declare const get: import("convex/server").RegisteredQuery<"public", {
    postId: import("convex/values").GenericId<"posts">;
}, Promise<{
    _id: import("convex/values").GenericId<"posts">;
    _creationTime: number;
    campaignId?: import("convex/values").GenericId<"campaigns">;
    title?: string;
    scheduledAt?: number;
    publishedAt?: number;
    approvedBy?: import("convex/values").GenericId<"users">;
    idempotencyKey?: string;
    timezone: string;
    createdAt: number;
    updatedAt: number;
    organizationId: import("convex/values").GenericId<"organizations">;
    status: "idea" | "draft" | "in_review" | "approved" | "scheduled" | "publishing" | "published" | "failed" | "archived";
    content: {
        hashtags?: string[];
        link?: string;
        firstComment?: string;
        body: string;
    };
    mediaAssetIds: import("convex/values").GenericId<"mediaAssets">[];
    createdBy: import("convex/values").GenericId<"users">;
} | null>>;
export declare const createDraft: import("convex/server").RegisteredMutation<"public", {
    timezone?: string;
    title?: string;
    organizationId: import("convex/values").GenericId<"organizations">;
    body: string;
}, Promise<import("convex/values").GenericId<"posts">>>;
export declare const update: import("convex/server").RegisteredMutation<"public", {
    status?: "idea" | "draft" | "in_review" | "approved" | "scheduled" | "publishing" | "published" | "failed" | "archived";
    title?: string;
    body?: string;
    postId: import("convex/values").GenericId<"posts">;
}, Promise<void>>;
export declare const schedule: import("convex/server").RegisteredMutation<"public", {
    scheduledAt: number;
    postId: import("convex/values").GenericId<"posts">;
}, Promise<void>>;
export declare const submitForReview: import("convex/server").RegisteredMutation<"public", {
    postId: import("convex/values").GenericId<"posts">;
}, Promise<void>>;
export declare const approve: import("convex/server").RegisteredMutation<"public", {
    postId: import("convex/values").GenericId<"posts">;
}, Promise<void>>;
//# sourceMappingURL=posts.d.ts.map