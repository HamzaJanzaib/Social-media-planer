import type { QueryCtx, MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { hasPermission, type Permission } from "./rbac";

type Ctx = QueryCtx | MutationCtx;

export async function getIdentity(ctx: Ctx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  return identity;
}

export async function requireIdentity(ctx: Ctx) {
  const identity = await getIdentity(ctx);
  if (!identity) throw new Error("Unauthenticated");
  return identity;
}

export async function getUserByClerkId(ctx: Ctx, clerkId: string) {
  return await ctx.db
    .query("users")
    .withIndex("by_clerk", (q) => q.eq("clerkId", clerkId))
    .unique();
}

export async function requireUser(ctx: Ctx) {
  const identity = await requireIdentity(ctx);
  const user = await getUserByClerkId(ctx, identity.subject);
  if (!user) throw new Error("User not provisioned. Call users.ensure first.");
  return { identity, user };
}

export async function requireOrgMember(
  ctx: Ctx,
  organizationId: Id<"organizations">
) {
  const { identity, user } = await requireUser(ctx);
  const member = await ctx.db
    .query("organizationMembers")
    .withIndex("by_org_user", (q) =>
      q.eq("organizationId", organizationId).eq("userId", user._id)
    )
    .unique();

  if (!member || member.status !== "active") {
    throw new Error("Forbidden: not a member of this organization");
  }

  return { identity, user, member };
}

export async function requirePermission(
  ctx: Ctx,
  organizationId: Id<"organizations">,
  permission: Permission
) {
  const { identity, user, member } = await requireOrgMember(
    ctx,
    organizationId
  );

  if (!hasPermission(member.role, member.customPermissions, permission)) {
    throw new Error(`Forbidden: missing permission ${permission}`);
  }

  return { identity, user, member };
}
