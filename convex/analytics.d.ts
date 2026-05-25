export declare const overview: import("convex/server").RegisteredQuery<"public", {
    days?: number;
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<{
    totals: {
        impressions: number;
        engagements: number;
        postsPublished: number;
        inboxReceived: number;
        inboxReplied: number;
    };
    engagementRate: number;
    avgResponseMinutes: number | null;
    publishedPostsCount: number;
    daily: {
        _id: import("convex/values").GenericId<"analyticsDaily">;
        _creationTime: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        impressions: number;
        date: string;
        engagements: number;
        followers: number;
        postsPublished: number;
        inboxReceived: number;
        inboxReplied: number;
    }[];
}>>;
export declare const rollupDaily: import("convex/server").RegisteredMutation<"internal", {
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<void>>;
export declare const rollupAllOrgs: import("convex/server").RegisteredMutation<"internal", {}, Promise<void>>;
//# sourceMappingURL=analytics.d.ts.map