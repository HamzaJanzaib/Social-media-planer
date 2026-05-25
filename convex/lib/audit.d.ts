import type { MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
export declare function writeAuditLog(ctx: MutationCtx, args: {
    organizationId: Id<"organizations">;
    actorUserId?: Id<"users">;
    actorType?: string;
    action: string;
    resourceType: string;
    resourceId?: string;
    metadata?: unknown;
}): Promise<void>;
//# sourceMappingURL=audit.d.ts.map