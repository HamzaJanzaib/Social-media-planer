import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requirePermission, requireOrgMember } from "./lib/auth";
import { writeAuditLog } from "./lib/audit";
import { ROLES } from "./lib/rbac";

const roleValidator = v.union(
  v.literal("admin"),
  v.literal("strategist"),
  v.literal("creator"),
  v.literal("community_manager"),
  v.literal("analyst"),
  v.literal("client_reviewer"),
  v.literal("viewer")
);

export const list = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireOrgMember(ctx, organizationId);

    const memberships = await ctx.db
      .query("organizationMembers")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();

    return await Promise.all(
      memberships.map(async (m) => {
        const user = m.userId ? await ctx.db.get(m.userId) : null;
        return {
          ...m,
          user: user
            ? {
                _id: user._id,
                email: user.email,
                name: user.name,
                avatarUrl: user.avatarUrl,
              }
            : null,
          displayEmail: user?.email ?? m.inviteEmail ?? "—",
        };
      })
    );
  },
});

export const invite = mutation({
  args: {
    organizationId: v.id("organizations"),
    email: v.string(),
    role: roleValidator,
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "org:members"
    );

    const email = args.email.trim().toLowerCase();
    if (!email.includes("@")) throw new Error("Invalid email");

    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();

    if (existingUser) {
      const existingMember = await ctx.db
        .query("organizationMembers")
        .withIndex("by_org_user", (q) =>
          q.eq("organizationId", args.organizationId).eq("userId", existingUser._id)
        )
        .unique();

      if (existingMember) {
        throw new Error("User is already a member");
      }

      const memberId = await ctx.db.insert("organizationMembers", {
        organizationId: args.organizationId,
        userId: existingUser._id,
        role: args.role,
        status: "active",
        invitedBy: user._id,
        createdAt: Date.now(),
      });

      await writeAuditLog(ctx, {
        organizationId: args.organizationId,
        actorUserId: user._id,
        action: "member.add",
        resourceType: "member",
        resourceId: memberId,
        metadata: { email, role: args.role },
      });

      return memberId;
    }

    const pending = await ctx.db
      .query("organizationMembers")
      .withIndex("by_org", (q) => q.eq("organizationId", args.organizationId))
      .collect();

    const dupInvite = pending.find(
      (m) => m.inviteEmail === email && m.status === "invited"
    );
    if (dupInvite) throw new Error("Invite already pending");

    const memberId = await ctx.db.insert("organizationMembers", {
      organizationId: args.organizationId,
      userId: user._id,
      role: args.role,
      status: "invited",
      inviteEmail: email,
      invitedBy: user._id,
      createdAt: Date.now(),
    });

    await writeAuditLog(ctx, {
      organizationId: args.organizationId,
      actorUserId: user._id,
      action: "member.invite",
      resourceType: "member",
      resourceId: memberId,
      metadata: { email, role: args.role },
    });

    return memberId;
  },
});

export const updateRole = mutation({
  args: {
    membershipId: v.id("organizationMembers"),
    role: roleValidator,
  },
  handler: async (ctx, { membershipId, role }) => {
    const membership = await ctx.db.get(membershipId);
    if (!membership) throw new Error("Member not found");

    const { user } = await requirePermission(
      ctx,
      membership.organizationId,
      "org:members"
    );

    if (membership.role === ROLES.owner) {
      throw new Error("Cannot change owner role");
    }

    await ctx.db.patch(membershipId, { role, status: "active" });

    await writeAuditLog(ctx, {
      organizationId: membership.organizationId,
      actorUserId: user._id,
      action: "member.role_update",
      resourceType: "member",
      resourceId: membershipId,
      metadata: { role },
    });
  },
});

export const remove = mutation({
  args: { membershipId: v.id("organizationMembers") },
  handler: async (ctx, { membershipId }) => {
    const membership = await ctx.db.get(membershipId);
    if (!membership) throw new Error("Member not found");

    const { user } = await requirePermission(
      ctx,
      membership.organizationId,
      "org:members"
    );

    if (membership.role === ROLES.owner) {
      throw new Error("Cannot remove workspace owner");
    }

    if (membership.userId === user._id) {
      throw new Error("Cannot remove yourself");
    }

    await ctx.db.delete(membershipId);

    await writeAuditLog(ctx, {
      organizationId: membership.organizationId,
      actorUserId: user._id,
      action: "member.remove",
      resourceType: "member",
      resourceId: membershipId,
    });
  },
});
