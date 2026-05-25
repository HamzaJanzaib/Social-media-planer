export declare const ROLES: {
    readonly owner: "owner";
    readonly admin: "admin";
    readonly strategist: "strategist";
    readonly creator: "creator";
    readonly community_manager: "community_manager";
    readonly analyst: "analyst";
    readonly client_reviewer: "client_reviewer";
    readonly viewer: "viewer";
};
export type Role = (typeof ROLES)[keyof typeof ROLES];
export declare const PERMISSIONS: {
    readonly "org:billing": readonly ["owner"];
    readonly "org:members": readonly ["owner", "admin"];
    readonly "posts:create": readonly ["owner", "admin", "strategist", "creator"];
    readonly "posts:approve": readonly ["owner", "admin", "strategist", "client_reviewer"];
    readonly "posts:publish": readonly ["owner", "admin", "strategist", "community_manager"];
    readonly "posts:delete": readonly ["owner", "admin", "strategist"];
    readonly "inbox:read": readonly ["owner", "admin", "strategist", "community_manager", "viewer"];
    readonly "inbox:reply": readonly ["owner", "admin", "community_manager"];
    readonly "analytics:read": readonly ["owner", "admin", "strategist", "analyst", "viewer"];
    readonly "integrations:manage": readonly ["owner", "admin"];
    readonly "crm:write": readonly ["owner", "admin", "strategist", "community_manager"];
    readonly "crm:read": readonly ["owner", "admin", "strategist", "community_manager", "analyst", "viewer"];
    readonly "automation:manage": readonly ["owner", "admin", "community_manager"];
    readonly "media:write": readonly ["owner", "admin", "strategist", "creator"];
    readonly "media:read": readonly ["owner", "admin", "strategist", "creator", "community_manager", "viewer"];
    readonly "ai:use": readonly ["owner", "admin", "strategist", "creator"];
    readonly "settings:read": readonly ["owner", "admin", "strategist", "creator", "community_manager", "analyst", "viewer"];
};
export type Permission = keyof typeof PERMISSIONS;
export declare function roleHasPermission(role: string, permission: Permission): boolean;
export declare function hasPermission(role: string, customPermissions: string[] | undefined, permission: Permission): boolean;
//# sourceMappingURL=rbac.d.ts.map