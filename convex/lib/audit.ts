import type { MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";

export async function writeAuditLog(
  ctx: MutationCtx,
  args: {
    organizationId: Id<"organizations">;
    actorUserId?: Id<"users">;
    actorType?: string;
    action: string;
    resourceType: string;
    resourceId?: string;
    metadata?: unknown;
  }
) {
  await ctx.db.insert("auditLogs", {
    organizationId: args.organizationId,
    actorUserId: args.actorUserId,
    actorType: args.actorType ?? "user",
    action: args.action,
    resourceType: args.resourceType,
    resourceId: args.resourceId,
    metadata: args.metadata,
    createdAt: Date.now(),
  });
}
