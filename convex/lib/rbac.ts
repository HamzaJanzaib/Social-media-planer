export const ROLES = {
  owner: "owner",
  admin: "admin",
  strategist: "strategist",
  creator: "creator",
  community_manager: "community_manager",
  analyst: "analyst",
  client_reviewer: "client_reviewer",
  viewer: "viewer",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const PERMISSIONS = {
  "org:billing": ["owner"],
  "org:members": ["owner", "admin"],
  "posts:create": ["owner", "admin", "strategist", "creator"],
  "posts:approve": ["owner", "admin", "strategist", "client_reviewer"],
  "posts:publish": ["owner", "admin", "strategist", "community_manager"],
  "posts:delete": ["owner", "admin", "strategist"],
  "inbox:read": [
    "owner",
    "admin",
    "strategist",
    "community_manager",
    "viewer",
  ],
  "inbox:reply": ["owner", "admin", "community_manager"],
  "analytics:read": [
    "owner",
    "admin",
    "strategist",
    "analyst",
    "viewer",
  ],
  "integrations:manage": ["owner", "admin"],
  "crm:write": ["owner", "admin", "strategist", "community_manager"],
  "crm:read": [
    "owner",
    "admin",
    "strategist",
    "community_manager",
    "analyst",
    "viewer",
  ],
  "automation:manage": ["owner", "admin", "community_manager"],
  "media:write": ["owner", "admin", "strategist", "creator"],
  "media:read": [
    "owner",
    "admin",
    "strategist",
    "creator",
    "community_manager",
    "viewer",
  ],
  "ai:use": ["owner", "admin", "strategist", "creator"],
  "settings:read": [
    "owner",
    "admin",
    "strategist",
    "creator",
    "community_manager",
    "analyst",
    "viewer",
  ],
} as const;

export type Permission = keyof typeof PERMISSIONS;

export function roleHasPermission(role: string, permission: Permission): boolean {
  const allowed = PERMISSIONS[permission] as readonly string[];
  return allowed.includes(role);
}

export function hasPermission(
  role: string,
  customPermissions: string[] | undefined,
  permission: Permission
): boolean {
  if (customPermissions?.includes(permission)) return true;
  return roleHasPermission(role, permission);
}
