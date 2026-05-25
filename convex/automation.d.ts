export declare const listRules: import("convex/server").RegisteredQuery<"public", {
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<{
    _id: import("convex/values").GenericId<"automationRules">;
    _creationTime: number;
    name: string;
    createdAt: number;
    organizationId: import("convex/values").GenericId<"organizations">;
    trigger: string;
    conditions: any;
    actions: any;
    isActive: boolean;
}[]>>;
export declare const createRule: import("convex/server").RegisteredMutation<"public", {
    keywords?: string[];
    platforms?: string[];
    tag?: string;
    autoReplyBody?: string;
    createCrmContact?: boolean;
    name: string;
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<import("convex/values").GenericId<"automationRules">>>;
export declare const toggleRule: import("convex/server").RegisteredMutation<"public", {
    isActive: boolean;
    ruleId: import("convex/values").GenericId<"automationRules">;
}, Promise<void>>;
export declare const listTemplates: import("convex/server").RegisteredQuery<"public", {
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<{
    _id: import("convex/values").GenericId<"replyTemplates">;
    _creationTime: number;
    shortcut?: string;
    name: string;
    organizationId: import("convex/values").GenericId<"organizations">;
    body: string;
}[]>>;
export declare const createTemplate: import("convex/server").RegisteredMutation<"public", {
    name: string;
    organizationId: import("convex/values").GenericId<"organizations">;
    body: string;
}, Promise<import("convex/values").GenericId<"replyTemplates">>>;
//# sourceMappingURL=automation.d.ts.map