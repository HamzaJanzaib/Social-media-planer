import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requirePermission, requireOrgMember } from "./lib/auth";
import { ROLES } from "./lib/rbac";
import { writeAuditLog } from "./lib/audit";
import { randomSuffix } from "./lib/slug";

const ASSIGNABLE_ROLES = [
  ROLES.admin,
  ROLES.strategist,
  ROLES.creator,
  ROLES.community_manager,
  ROLES.analyst,
  ROLES.client_reviewer,
  ROLES.viewer,
] as const;

export const list = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireOrgMember(ctx, organizationId);

    const memberships = await ctx.db
      .query("organizationMembers")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();

    const invites = await ctx.db
      .query("orgInvites")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();

    const members = await Promise.all(
      memberships.map(async (m) => {
        const user = await ctx.db.get(m.userId);
        return {
          kind: "member" as const,
          membershipId: m._id,
          userId: m.userId,
          email: user?.email ?? "",
          name: user?.name,
          role: m.role,
          status: m.status,
          createdAt: m.createdAt,
        };
      })
    );

    const pendingInvites = invites
      .filter((i) => i.status === "pending")
      .map((i) => ({
        kind: "invite" as const,
        inviteId: i._id,
        email: i.email,
        role: i.role,
        status: i.status,
        createdAt: i.createdAt,
      }));

    return [...members, ...pendingInvites];
  },
});

export const invite = mutation({
  args: {
    organizationId: v.id("organizations"),
    email: v.string(),
    role: v.string(),
  },
  handler: async (ctx, args) => {
    const { user } = await requirePermission(
      ctx,
      args.organizationId,
      "org:members"
    );

    const email = args.email.trim().toLowerCase();
    if (!email.includes("@")) throw new Error("Invalid email");

    const existingInvite = await ctx.db
      .query("orgInvites")
      .withIndex("by_org_email", (q) =>
        q.eq("organizationId", args.organizationId).eq("email", email)
      )
      .first();

    if (existingInvite?.status === "pending") {
      throw new Error("Invite already pending for this email");
    }

    const token = `inv_${randomSuffix()}${randomSuffix()}`;

    const inviteId = await ctx.db.insert("orgInvites", {
      organizationId: args.organizationId,
      email,
      role: args.role,
      token,
      status: "pending",
      invitedBy: user._id,
      createdAt: Date.now(),
    });

    await writeAuditLog(ctx, {
      organizationId: args.organizationId,
      actorUserId: user._id,
      action: "member.invite",
      resourceType: "orgInvite",
      resourceId: inviteId,
      metadata: { email, role: args.role },
    });

    return { inviteId, token };
  },
});

export const revokeInvite = mutation({
  args: { inviteId: v.id("orgInvites") },
  handler: async (ctx, { inviteId }) => {
    const invite = await ctx.db.get(inviteId);
    if (!invite) throw new Error("Invite not found");

    const { user } = await requirePermission(
      ctx,
      invite.organizationId,
      "org:members"
    );

    await ctx.db.patch(inviteId, { status: "revoked" });

    await writeAuditLog(ctx, {
      organizationId: invite.organizationId,
      actorUserId: user._id,
      action: "member.invite_revoke",
      resourceType: "orgInvite",
      resourceId: inviteId,
    });
  },
});

export const updateRole = mutation({
  args: {
    membershipId: v.id("organizationMembers"),
    role: v.string(),
  },
  handler: async (ctx, { membershipId, role }) => {
    if (!ASSIGNABLE_ROLES.includes(role as (typeof ASSIGNABLE_ROLES)[number])) {
      throw new Error("Invalid role");
    }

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

    await ctx.db.patch(membershipId, { role });

    await writeAuditLog(ctx, {
      organizationId: membership.organizationId,
      actorUserId: user._id,
      action: "member.role_update",
      resourceType: "organizationMember",
      resourceId: membershipId,
      metadata: { role },
    });
  },
});

export const removeMember = mutation({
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

    await ctx.db.patch(membershipId, { status: "suspended" });

    await writeAuditLog(ctx, {
      organizationId: membership.organizationId,
      actorUserId: user._id,
      action: "member.remove",
      resourceType: "organizationMember",
      resourceId: membershipId,
    });
  },
});

export const acceptInvite = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new Error("User not found");

    const invite = await ctx.db
      .query("orgInvites")
      .withIndex("by_token", (q) => q.eq("token", token))
      .unique();

    if (!invite || invite.status !== "pending") {
      throw new Error("Invalid or expired invite");
    }

    if (user.email.toLowerCase() !== invite.email) {
      throw new Error("Invite email does not match your account");
    }

    const existing = await ctx.db
      .query("organizationMembers")
      .withIndex("by_org_user", (q) =>
        q.eq("organizationId", invite.organizationId).eq("userId", user._id)
      )
      .unique();

    if (!existing) {
      await ctx.db.insert("organizationMembers", {
        organizationId: invite.organizationId,
        userId: user._id,
        role: invite.role,
        status: "active",
        invitedBy: invite.invitedBy,
        createdAt: Date.now(),
      });
    } else if (existing.status !== "active") {
      await ctx.db.patch(existing._id, {
        role: invite.role,
        status: "active",
      });
    }

    await ctx.db.patch(invite._id, { status: "accepted" });

    return invite.organizationId;
  },
});
