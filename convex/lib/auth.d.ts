import type { QueryCtx, MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { type Permission } from "./rbac";
type Ctx = QueryCtx | MutationCtx;
export declare function getIdentity(ctx: Ctx): Promise<import("convex/server").UserIdentity | null>;
export declare function requireIdentity(ctx: Ctx): Promise<import("convex/server").UserIdentity>;
export declare function getUserByClerkId(ctx: Ctx, clerkId: string): Promise<{
    _id: import("convex/values").GenericId<"users">;
    _creationTime: number;
    name?: string;
    avatarUrl?: string;
    createdAt: number;
    clerkId: string;
    email: string;
} | null>;
export declare function requireUser(ctx: Ctx): Promise<{
    identity: import("convex/server").UserIdentity;
    user: {
        _id: import("convex/values").GenericId<"users">;
        _creationTime: number;
        name?: string;
        avatarUrl?: string;
        createdAt: number;
        clerkId: string;
        email: string;
    };
}>;
export declare function requireOrgMember(ctx: Ctx, organizationId: Id<"organizations">): Promise<{
    identity: import("convex/server").UserIdentity;
    user: {
        _id: import("convex/values").GenericId<"users">;
        _creationTime: number;
        name?: string;
        avatarUrl?: string;
        createdAt: number;
        clerkId: string;
        email: string;
    };
    member: {
        _id: import("convex/values").GenericId<"organizationMembers">;
        _creationTime: number;
        customPermissions?: string[];
        invitedBy?: import("convex/values").GenericId<"users">;
        createdAt: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        userId: import("convex/values").GenericId<"users">;
        role: string;
        status: "active" | "invited" | "suspended";
    };
}>;
export declare function requirePermission(ctx: Ctx, organizationId: Id<"organizations">, permission: Permission): Promise<{
    identity: import("convex/server").UserIdentity;
    user: {
        _id: import("convex/values").GenericId<"users">;
        _creationTime: number;
        name?: string;
        avatarUrl?: string;
        createdAt: number;
        clerkId: string;
        email: string;
    };
    member: {
        _id: import("convex/values").GenericId<"organizationMembers">;
        _creationTime: number;
        customPermissions?: string[];
        invitedBy?: import("convex/values").GenericId<"users">;
        createdAt: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        userId: import("convex/values").GenericId<"users">;
        role: string;
        status: "active" | "invited" | "suspended";
    };
}>;
export {};
//# sourceMappingURL=auth.d.ts.map