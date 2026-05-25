export declare const listThreads: import("convex/server").RegisteredQuery<"public", {
    status?: "open" | "pending" | "resolved";
    limit?: number;
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<{
    _id: import("convex/values").GenericId<"inboxThreads">;
    _creationTime: number;
    participantHandle?: string;
    assignedTo?: import("convex/values").GenericId<"users">;
    sentiment?: string;
    slaDueAt?: number;
    subject?: string;
    crmContactId?: import("convex/values").GenericId<"crmContacts">;
    type: "comment" | "dm" | "mention";
    organizationId: import("convex/values").GenericId<"organizations">;
    status: "open" | "pending" | "resolved";
    platform: string;
    socialAccountId: import("convex/values").GenericId<"socialAccounts">;
    externalThreadId: string;
    lastMessageAt: number;
    unreadCount: number;
    tags: string[];
}[]>>;
export declare const getThread: import("convex/server").RegisteredQuery<"public", {
    threadId: import("convex/values").GenericId<"inboxThreads">;
}, Promise<{
    _id: import("convex/values").GenericId<"inboxThreads">;
    _creationTime: number;
    participantHandle?: string;
    assignedTo?: import("convex/values").GenericId<"users">;
    sentiment?: string;
    slaDueAt?: number;
    subject?: string;
    crmContactId?: import("convex/values").GenericId<"crmContacts">;
    type: "comment" | "dm" | "mention";
    organizationId: import("convex/values").GenericId<"organizations">;
    status: "open" | "pending" | "resolved";
    platform: string;
    socialAccountId: import("convex/values").GenericId<"socialAccounts">;
    externalThreadId: string;
    lastMessageAt: number;
    unreadCount: number;
    tags: string[];
} | null>>;
export declare const listMessages: import("convex/server").RegisteredQuery<"public", {
    threadId: import("convex/values").GenericId<"inboxThreads">;
}, Promise<{
    _id: import("convex/values").GenericId<"inboxMessages">;
    _creationTime: number;
    externalMessageId?: string;
    sentBy?: import("convex/values").GenericId<"users">;
    aiConfidence?: number;
    createdAt: number;
    organizationId: import("convex/values").GenericId<"organizations">;
    body: string;
    threadId: import("convex/values").GenericId<"inboxThreads">;
    direction: "inbound" | "outbound";
    isAutomated: boolean;
}[]>>;
export declare const reply: import("convex/server").RegisteredMutation<"public", {
    isAutomated?: boolean;
    aiConfidence?: number;
    body: string;
    threadId: import("convex/values").GenericId<"inboxThreads">;
}, Promise<void>>;
export declare const assign: import("convex/server").RegisteredMutation<"public", {
    assigneeId?: import("convex/values").GenericId<"users">;
    threadId: import("convex/values").GenericId<"inboxThreads">;
}, Promise<void>>;
export declare const resolve: import("convex/server").RegisteredMutation<"public", {
    threadId: import("convex/values").GenericId<"inboxThreads">;
}, Promise<void>>;
export declare const markRead: import("convex/server").RegisteredMutation<"public", {
    threadId: import("convex/values").GenericId<"inboxThreads">;
}, Promise<void>>;
export declare const suggestReplyForThread: import("convex/server").RegisteredQuery<"public", {
    threadId: import("convex/values").GenericId<"inboxThreads">;
}, Promise<{
    body: string;
    confidence: number;
} | null>>;
/** Process inbound message against automation rules (internal). */
export declare const processInbound: import("convex/server").RegisteredMutation<"internal", {
    platform: string;
    body: string;
    threadId: import("convex/values").GenericId<"inboxThreads">;
    messageId: import("convex/values").GenericId<"inboxMessages">;
}, Promise<void>>;
//# sourceMappingURL=inbox.d.ts.map