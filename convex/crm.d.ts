export declare const listContacts: import("convex/server").RegisteredQuery<"public", {
    stage?: string;
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<{
    _id: import("convex/values").GenericId<"crmContacts">;
    _creationTime: number;
    email?: string;
    ownerId?: import("convex/values").GenericId<"users">;
    notes?: string;
    createdAt: number;
    updatedAt: number;
    organizationId: import("convex/values").GenericId<"organizations">;
    displayName: string;
    tags: string[];
    socialHandles: {
        platform: string;
        handle: string;
    }[];
    stage: string;
}[]>>;
export declare const createContact: import("convex/server").RegisteredMutation<"public", {
    email?: string;
    stage?: string;
    notes?: string;
    organizationId: import("convex/values").GenericId<"organizations">;
    displayName: string;
}, Promise<import("convex/values").GenericId<"crmContacts">>>;
export declare const updateStage: import("convex/server").RegisteredMutation<"public", {
    contactId: import("convex/values").GenericId<"crmContacts">;
    stage: string;
}, Promise<void>>;
export declare const listActivities: import("convex/server").RegisteredQuery<"public", {
    contactId: import("convex/values").GenericId<"crmContacts">;
}, Promise<{
    _id: import("convex/values").GenericId<"crmActivities">;
    _creationTime: number;
    metadata?: any;
    createdBy?: import("convex/values").GenericId<"users">;
    type: string;
    createdAt: number;
    organizationId: import("convex/values").GenericId<"organizations">;
    contactId: import("convex/values").GenericId<"crmContacts">;
    summary: string;
}[]>>;
//# sourceMappingURL=crm.d.ts.map