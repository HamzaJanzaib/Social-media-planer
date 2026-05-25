export declare const listRuns: import("convex/server").RegisteredQuery<"public", {
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<{
    _id: import("convex/values").GenericId<"aiRuns">;
    _creationTime: number;
    output?: any;
    createdAt: number;
    organizationId: import("convex/values").GenericId<"organizations">;
    status: string;
    createdBy: import("convex/values").GenericId<"users">;
    agentType: string;
    input: any;
    model: string;
    creditsCharged: number;
}[]>>;
export declare const saveRun: import("convex/server").RegisteredMutation<"public", {
    organizationId: import("convex/values").GenericId<"organizations">;
    status: string;
    agentType: string;
    input: any;
    output: any;
    model: string;
    creditsCharged: number;
}, Promise<import("convex/values").GenericId<"aiRuns">>>;
export declare const generateCaption: import("convex/server").RegisteredAction<"public", {
    tone?: string;
    organizationId: import("convex/values").GenericId<"organizations">;
    platform: string;
    topic: string;
}, Promise<{
    caption: string;
    hashtags: string[];
}>>;
//# sourceMappingURL=ai.d.ts.map