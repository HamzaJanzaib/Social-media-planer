declare const _default: import("convex/server").SchemaDefinition<{
    organizations: import("convex/server").TableDefinition<import("convex/values").VObject<{
        parentOrganizationId?: import("convex/values").GenericId<"organizations">;
        industry?: string;
        brandKit?: {
            primaryColor?: string;
            logoAssetId?: import("convex/values").GenericId<"mediaAssets">;
            voiceGuidelines?: string;
        };
        stripeCustomerId?: string;
        planId?: string;
        type: "business" | "agency" | "client";
        name: string;
        slug: string;
        timezone: string;
        settings: {
            inboxSlaMinutes?: number;
            minAutoReplyConfidence?: number;
            approvalRequired: boolean;
            aiAutoPublish: boolean;
            defaultLocale: string;
        };
        usage: {
            scheduledPostsThisMonth: number;
            aiCreditsUsed: number;
        };
        createdAt: number;
        updatedAt: number;
    }, {
        name: import("convex/values").VString<string, "required">;
        slug: import("convex/values").VString<string, "required">;
        type: import("convex/values").VUnion<"business" | "agency" | "client", [import("convex/values").VLiteral<"business", "required">, import("convex/values").VLiteral<"agency", "required">, import("convex/values").VLiteral<"client", "required">], "required", never>;
        parentOrganizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations"> | undefined, "optional">;
        industry: import("convex/values").VString<string | undefined, "optional">;
        timezone: import("convex/values").VString<string, "required">;
        brandKit: import("convex/values").VObject<{
            primaryColor?: string;
            logoAssetId?: import("convex/values").GenericId<"mediaAssets">;
            voiceGuidelines?: string;
        } | undefined, {
            primaryColor: import("convex/values").VString<string | undefined, "optional">;
            logoAssetId: import("convex/values").VId<import("convex/values").GenericId<"mediaAssets"> | undefined, "optional">;
            voiceGuidelines: import("convex/values").VString<string | undefined, "optional">;
        }, "optional", "primaryColor" | "logoAssetId" | "voiceGuidelines">;
        settings: import("convex/values").VObject<{
            inboxSlaMinutes?: number;
            minAutoReplyConfidence?: number;
            approvalRequired: boolean;
            aiAutoPublish: boolean;
            defaultLocale: string;
        }, {
            approvalRequired: import("convex/values").VBoolean<boolean, "required">;
            aiAutoPublish: import("convex/values").VBoolean<boolean, "required">;
            defaultLocale: import("convex/values").VString<string, "required">;
            inboxSlaMinutes: import("convex/values").VFloat64<number | undefined, "optional">;
            minAutoReplyConfidence: import("convex/values").VFloat64<number | undefined, "optional">;
        }, "required", "approvalRequired" | "aiAutoPublish" | "defaultLocale" | "inboxSlaMinutes" | "minAutoReplyConfidence">;
        stripeCustomerId: import("convex/values").VString<string | undefined, "optional">;
        planId: import("convex/values").VString<string | undefined, "optional">;
        usage: import("convex/values").VObject<{
            scheduledPostsThisMonth: number;
            aiCreditsUsed: number;
        }, {
            scheduledPostsThisMonth: import("convex/values").VFloat64<number, "required">;
            aiCreditsUsed: import("convex/values").VFloat64<number, "required">;
        }, "required", "scheduledPostsThisMonth" | "aiCreditsUsed">;
        createdAt: import("convex/values").VFloat64<number, "required">;
        updatedAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "type" | "name" | "slug" | "parentOrganizationId" | "industry" | "timezone" | "brandKit" | "settings" | "stripeCustomerId" | "planId" | "usage" | "createdAt" | "updatedAt" | "brandKit.primaryColor" | "brandKit.logoAssetId" | "brandKit.voiceGuidelines" | "settings.approvalRequired" | "settings.aiAutoPublish" | "settings.defaultLocale" | "settings.inboxSlaMinutes" | "settings.minAutoReplyConfidence" | "usage.scheduledPostsThisMonth" | "usage.aiCreditsUsed">, {
        by_slug: ["slug", "_creationTime"];
        by_parent: ["parentOrganizationId", "_creationTime"];
    }, {}, {}>;
    users: import("convex/server").TableDefinition<import("convex/values").VObject<{
        name?: string;
        avatarUrl?: string;
        createdAt: number;
        clerkId: string;
        email: string;
    }, {
        clerkId: import("convex/values").VString<string, "required">;
        email: import("convex/values").VString<string, "required">;
        name: import("convex/values").VString<string | undefined, "optional">;
        avatarUrl: import("convex/values").VString<string | undefined, "optional">;
        createdAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "name" | "createdAt" | "clerkId" | "email" | "avatarUrl">, {
        by_clerk: ["clerkId", "_creationTime"];
    }, {}, {}>;
    organizationMembers: import("convex/server").TableDefinition<import("convex/values").VObject<{
        customPermissions?: string[];
        invitedBy?: import("convex/values").GenericId<"users">;
        createdAt: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        userId: import("convex/values").GenericId<"users">;
        role: string;
        status: "active" | "invited" | "suspended";
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        role: import("convex/values").VString<string, "required">;
        customPermissions: import("convex/values").VArray<string[] | undefined, import("convex/values").VString<string, "required">, "optional">;
        status: import("convex/values").VUnion<"active" | "invited" | "suspended", [import("convex/values").VLiteral<"active", "required">, import("convex/values").VLiteral<"invited", "required">, import("convex/values").VLiteral<"suspended", "required">], "required", never>;
        invitedBy: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        createdAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "createdAt" | "organizationId" | "userId" | "role" | "customPermissions" | "status" | "invitedBy">, {
        by_org: ["organizationId", "_creationTime"];
        by_user: ["userId", "_creationTime"];
        by_org_user: ["organizationId", "userId", "_creationTime"];
    }, {}, {}>;
    agencyClientAccess: import("convex/server").TableDefinition<import("convex/values").VObject<{
        userId: import("convex/values").GenericId<"users">;
        role: string;
        agencyOrganizationId: import("convex/values").GenericId<"organizations">;
        clientOrganizationId: import("convex/values").GenericId<"organizations">;
    }, {
        agencyOrganizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        clientOrganizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        role: import("convex/values").VString<string, "required">;
    }, "required", "userId" | "role" | "agencyOrganizationId" | "clientOrganizationId">, {
        by_agency_user: ["agencyOrganizationId", "userId", "_creationTime"];
    }, {}, {}>;
    socialAccounts: import("convex/server").TableDefinition<import("convex/values").VObject<{
        username?: string;
        profileImageUrl?: string;
        refreshTokenEnc?: string;
        tokenExpiresAt?: number;
        metadata?: any;
        createdAt: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        status: "active" | "expired" | "revoked";
        platform: "instagram" | "facebook" | "linkedin" | "x" | "tiktok" | "youtube" | "pinterest";
        externalAccountId: string;
        displayName: string;
        accessTokenEnc: string;
        scopes: string[];
        connectedBy: import("convex/values").GenericId<"users">;
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        platform: import("convex/values").VUnion<"instagram" | "facebook" | "linkedin" | "x" | "tiktok" | "youtube" | "pinterest", [import("convex/values").VLiteral<"instagram", "required">, import("convex/values").VLiteral<"facebook", "required">, import("convex/values").VLiteral<"linkedin", "required">, import("convex/values").VLiteral<"x", "required">, import("convex/values").VLiteral<"tiktok", "required">, import("convex/values").VLiteral<"youtube", "required">, import("convex/values").VLiteral<"pinterest", "required">], "required", never>;
        externalAccountId: import("convex/values").VString<string, "required">;
        displayName: import("convex/values").VString<string, "required">;
        username: import("convex/values").VString<string | undefined, "optional">;
        profileImageUrl: import("convex/values").VString<string | undefined, "optional">;
        accessTokenEnc: import("convex/values").VString<string, "required">;
        refreshTokenEnc: import("convex/values").VString<string | undefined, "optional">;
        tokenExpiresAt: import("convex/values").VFloat64<number | undefined, "optional">;
        scopes: import("convex/values").VArray<string[], import("convex/values").VString<string, "required">, "required">;
        status: import("convex/values").VUnion<"active" | "expired" | "revoked", [import("convex/values").VLiteral<"active", "required">, import("convex/values").VLiteral<"expired", "required">, import("convex/values").VLiteral<"revoked", "required">], "required", never>;
        metadata: import("convex/values").VAny<any, "optional", string>;
        connectedBy: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        createdAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "createdAt" | "organizationId" | "status" | "platform" | "externalAccountId" | "displayName" | "username" | "profileImageUrl" | "accessTokenEnc" | "refreshTokenEnc" | "tokenExpiresAt" | "scopes" | "metadata" | "connectedBy" | `metadata.${string}`>, {
        by_org: ["organizationId", "_creationTime"];
        by_org_platform: ["organizationId", "platform", "_creationTime"];
    }, {}, {}>;
    campaigns: import("convex/server").TableDefinition<import("convex/values").VObject<{
        description?: string;
        color?: string;
        startDate?: string;
        endDate?: string;
        name: string;
        createdAt: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        status: string;
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        name: import("convex/values").VString<string, "required">;
        description: import("convex/values").VString<string | undefined, "optional">;
        color: import("convex/values").VString<string | undefined, "optional">;
        startDate: import("convex/values").VString<string | undefined, "optional">;
        endDate: import("convex/values").VString<string | undefined, "optional">;
        status: import("convex/values").VString<string, "required">;
        createdAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "name" | "createdAt" | "organizationId" | "status" | "description" | "color" | "startDate" | "endDate">, {
        by_org: ["organizationId", "_creationTime"];
    }, {}, {}>;
    posts: import("convex/server").TableDefinition<import("convex/values").VObject<{
        campaignId?: import("convex/values").GenericId<"campaigns">;
        title?: string;
        scheduledAt?: number;
        publishedAt?: number;
        approvedBy?: import("convex/values").GenericId<"users">;
        idempotencyKey?: string;
        timezone: string;
        createdAt: number;
        updatedAt: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        status: "idea" | "draft" | "in_review" | "approved" | "scheduled" | "publishing" | "published" | "failed" | "archived";
        content: {
            hashtags?: string[];
            link?: string;
            firstComment?: string;
            body: string;
        };
        mediaAssetIds: import("convex/values").GenericId<"mediaAssets">[];
        createdBy: import("convex/values").GenericId<"users">;
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        campaignId: import("convex/values").VId<import("convex/values").GenericId<"campaigns"> | undefined, "optional">;
        title: import("convex/values").VString<string | undefined, "optional">;
        status: import("convex/values").VUnion<"idea" | "draft" | "in_review" | "approved" | "scheduled" | "publishing" | "published" | "failed" | "archived", [import("convex/values").VLiteral<"idea", "required">, import("convex/values").VLiteral<"draft", "required">, import("convex/values").VLiteral<"in_review", "required">, import("convex/values").VLiteral<"approved", "required">, import("convex/values").VLiteral<"scheduled", "required">, import("convex/values").VLiteral<"publishing", "required">, import("convex/values").VLiteral<"published", "required">, import("convex/values").VLiteral<"failed", "required">, import("convex/values").VLiteral<"archived", "required">], "required", never>;
        content: import("convex/values").VObject<{
            hashtags?: string[];
            link?: string;
            firstComment?: string;
            body: string;
        }, {
            body: import("convex/values").VString<string, "required">;
            hashtags: import("convex/values").VArray<string[] | undefined, import("convex/values").VString<string, "required">, "optional">;
            link: import("convex/values").VString<string | undefined, "optional">;
            firstComment: import("convex/values").VString<string | undefined, "optional">;
        }, "required", "body" | "hashtags" | "link" | "firstComment">;
        mediaAssetIds: import("convex/values").VArray<import("convex/values").GenericId<"mediaAssets">[], import("convex/values").VId<import("convex/values").GenericId<"mediaAssets">, "required">, "required">;
        scheduledAt: import("convex/values").VFloat64<number | undefined, "optional">;
        publishedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        timezone: import("convex/values").VString<string, "required">;
        createdBy: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        approvedBy: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        idempotencyKey: import("convex/values").VString<string | undefined, "optional">;
        createdAt: import("convex/values").VFloat64<number, "required">;
        updatedAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "timezone" | "createdAt" | "updatedAt" | "organizationId" | "status" | "campaignId" | "title" | "content" | "mediaAssetIds" | "scheduledAt" | "publishedAt" | "createdBy" | "approvedBy" | "idempotencyKey" | "content.body" | "content.hashtags" | "content.link" | "content.firstComment">, {
        by_org: ["organizationId", "_creationTime"];
        by_org_status: ["organizationId", "status", "_creationTime"];
        by_org_scheduledAt: ["organizationId", "scheduledAt", "_creationTime"];
    }, {}, {}>;
    postTargets: import("convex/server").TableDefinition<import("convex/values").VObject<{
        publishedAt?: number;
        platformPostId?: string;
        platformPermalink?: string;
        errorMessage?: string;
        organizationId: import("convex/values").GenericId<"organizations">;
        status: string;
        platform: string;
        postId: import("convex/values").GenericId<"posts">;
        socialAccountId: import("convex/values").GenericId<"socialAccounts">;
    }, {
        postId: import("convex/values").VId<import("convex/values").GenericId<"posts">, "required">;
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        socialAccountId: import("convex/values").VId<import("convex/values").GenericId<"socialAccounts">, "required">;
        platform: import("convex/values").VString<string, "required">;
        platformPostId: import("convex/values").VString<string | undefined, "optional">;
        platformPermalink: import("convex/values").VString<string | undefined, "optional">;
        status: import("convex/values").VString<string, "required">;
        errorMessage: import("convex/values").VString<string | undefined, "optional">;
        publishedAt: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "organizationId" | "status" | "platform" | "publishedAt" | "postId" | "socialAccountId" | "platformPostId" | "platformPermalink" | "errorMessage">, {
        by_post: ["postId", "_creationTime"];
        by_org_status: ["organizationId", "status", "_creationTime"];
    }, {}, {}>;
    postMetrics: import("convex/server").TableDefinition<import("convex/values").VObject<{
        organizationId: import("convex/values").GenericId<"organizations">;
        postTargetId: import("convex/values").GenericId<"postTargets">;
        impressions: number;
        reach: number;
        likes: number;
        comments: number;
        shares: number;
        clicks: number;
        saves: number;
        engagementRate: number;
        fetchedAt: number;
    }, {
        postTargetId: import("convex/values").VId<import("convex/values").GenericId<"postTargets">, "required">;
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        impressions: import("convex/values").VFloat64<number, "required">;
        reach: import("convex/values").VFloat64<number, "required">;
        likes: import("convex/values").VFloat64<number, "required">;
        comments: import("convex/values").VFloat64<number, "required">;
        shares: import("convex/values").VFloat64<number, "required">;
        clicks: import("convex/values").VFloat64<number, "required">;
        saves: import("convex/values").VFloat64<number, "required">;
        engagementRate: import("convex/values").VFloat64<number, "required">;
        fetchedAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "organizationId" | "postTargetId" | "impressions" | "reach" | "likes" | "comments" | "shares" | "clicks" | "saves" | "engagementRate" | "fetchedAt">, {
        by_target: ["postTargetId", "_creationTime"];
    }, {}, {}>;
    inboxThreads: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        socialAccountId: import("convex/values").VId<import("convex/values").GenericId<"socialAccounts">, "required">;
        platform: import("convex/values").VString<string, "required">;
        externalThreadId: import("convex/values").VString<string, "required">;
        type: import("convex/values").VUnion<"comment" | "dm" | "mention", [import("convex/values").VLiteral<"comment", "required">, import("convex/values").VLiteral<"dm", "required">, import("convex/values").VLiteral<"mention", "required">], "required", never>;
        participantHandle: import("convex/values").VString<string | undefined, "optional">;
        status: import("convex/values").VUnion<"open" | "pending" | "resolved", [import("convex/values").VLiteral<"open", "required">, import("convex/values").VLiteral<"pending", "required">, import("convex/values").VLiteral<"resolved", "required">], "required", never>;
        assignedTo: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        sentiment: import("convex/values").VString<string | undefined, "optional">;
        slaDueAt: import("convex/values").VFloat64<number | undefined, "optional">;
        subject: import("convex/values").VString<string | undefined, "optional">;
        lastMessageAt: import("convex/values").VFloat64<number, "required">;
        unreadCount: import("convex/values").VFloat64<number, "required">;
        tags: import("convex/values").VArray<string[], import("convex/values").VString<string, "required">, "required">;
        crmContactId: import("convex/values").VId<import("convex/values").GenericId<"crmContacts"> | undefined, "optional">;
    }, "required", "type" | "organizationId" | "status" | "platform" | "socialAccountId" | "externalThreadId" | "participantHandle" | "assignedTo" | "sentiment" | "slaDueAt" | "subject" | "lastMessageAt" | "unreadCount" | "tags" | "crmContactId">, {
        by_org_updatedAt: ["organizationId", "lastMessageAt", "_creationTime"];
        by_org_status: ["organizationId", "status", "_creationTime"];
    }, {}, {}>;
    inboxMessages: import("convex/server").TableDefinition<import("convex/values").VObject<{
        externalMessageId?: string;
        sentBy?: import("convex/values").GenericId<"users">;
        aiConfidence?: number;
        createdAt: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        body: string;
        threadId: import("convex/values").GenericId<"inboxThreads">;
        direction: "inbound" | "outbound";
        isAutomated: boolean;
    }, {
        threadId: import("convex/values").VId<import("convex/values").GenericId<"inboxThreads">, "required">;
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        direction: import("convex/values").VUnion<"inbound" | "outbound", [import("convex/values").VLiteral<"inbound", "required">, import("convex/values").VLiteral<"outbound", "required">], "required", never>;
        body: import("convex/values").VString<string, "required">;
        externalMessageId: import("convex/values").VString<string | undefined, "optional">;
        sentBy: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        isAutomated: import("convex/values").VBoolean<boolean, "required">;
        aiConfidence: import("convex/values").VFloat64<number | undefined, "optional">;
        createdAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "createdAt" | "organizationId" | "body" | "threadId" | "direction" | "externalMessageId" | "sentBy" | "isAutomated" | "aiConfidence">, {
        by_thread: ["threadId", "createdAt", "_creationTime"];
    }, {}, {}>;
    crmActivities: import("convex/server").TableDefinition<import("convex/values").VObject<{
        metadata?: any;
        createdBy?: import("convex/values").GenericId<"users">;
        type: string;
        createdAt: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        contactId: import("convex/values").GenericId<"crmContacts">;
        summary: string;
    }, {
        contactId: import("convex/values").VId<import("convex/values").GenericId<"crmContacts">, "required">;
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        type: import("convex/values").VString<string, "required">;
        summary: import("convex/values").VString<string, "required">;
        metadata: import("convex/values").VAny<any, "optional", string>;
        createdBy: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        createdAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "type" | "createdAt" | "organizationId" | "metadata" | `metadata.${string}` | "createdBy" | "contactId" | "summary">, {
        by_contact: ["contactId", "createdAt", "_creationTime"];
    }, {}, {}>;
    crmContacts: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        displayName: import("convex/values").VString<string, "required">;
        email: import("convex/values").VString<string | undefined, "optional">;
        socialHandles: import("convex/values").VArray<{
            platform: string;
            handle: string;
        }[], import("convex/values").VObject<{
            platform: string;
            handle: string;
        }, {
            platform: import("convex/values").VString<string, "required">;
            handle: import("convex/values").VString<string, "required">;
        }, "required", "platform" | "handle">, "required">;
        tags: import("convex/values").VArray<string[], import("convex/values").VString<string, "required">, "required">;
        stage: import("convex/values").VString<string, "required">;
        ownerId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        notes: import("convex/values").VString<string | undefined, "optional">;
        createdAt: import("convex/values").VFloat64<number, "required">;
        updatedAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "createdAt" | "updatedAt" | "email" | "organizationId" | "displayName" | "tags" | "socialHandles" | "stage" | "ownerId" | "notes">, {
        by_org: ["organizationId", "_creationTime"];
        by_org_stage: ["organizationId", "stage", "_creationTime"];
    }, {}, {}>;
    mediaAssets: import("convex/server").TableDefinition<import("convex/values").VObject<{
        folderId?: import("convex/values").GenericId<"mediaFolders">;
        type: "image" | "video" | "document";
        name: string;
        createdAt: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        createdBy: import("convex/values").GenericId<"users">;
        tags: string[];
        mimeType: string;
        storageKey: string;
        cdnUrl: string;
        sizeBytes: number;
        aiGenerated: boolean;
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        name: import("convex/values").VString<string, "required">;
        type: import("convex/values").VUnion<"image" | "video" | "document", [import("convex/values").VLiteral<"image", "required">, import("convex/values").VLiteral<"video", "required">, import("convex/values").VLiteral<"document", "required">], "required", never>;
        mimeType: import("convex/values").VString<string, "required">;
        storageKey: import("convex/values").VString<string, "required">;
        cdnUrl: import("convex/values").VString<string, "required">;
        sizeBytes: import("convex/values").VFloat64<number, "required">;
        folderId: import("convex/values").VId<import("convex/values").GenericId<"mediaFolders"> | undefined, "optional">;
        tags: import("convex/values").VArray<string[], import("convex/values").VString<string, "required">, "required">;
        aiGenerated: import("convex/values").VBoolean<boolean, "required">;
        createdBy: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        createdAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "type" | "name" | "createdAt" | "organizationId" | "createdBy" | "tags" | "mimeType" | "storageKey" | "cdnUrl" | "sizeBytes" | "folderId" | "aiGenerated">, {
        by_org: ["organizationId", "_creationTime"];
        by_folder: ["folderId", "_creationTime"];
    }, {}, {}>;
    mediaFolders: import("convex/server").TableDefinition<import("convex/values").VObject<{
        parentId?: import("convex/values").GenericId<"mediaFolders">;
        name: string;
        organizationId: import("convex/values").GenericId<"organizations">;
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        name: import("convex/values").VString<string, "required">;
        parentId: import("convex/values").VId<import("convex/values").GenericId<"mediaFolders"> | undefined, "optional">;
    }, "required", "name" | "organizationId" | "parentId">, {
        by_org: ["organizationId", "_creationTime"];
    }, {}, {}>;
    automationRules: import("convex/server").TableDefinition<import("convex/values").VObject<{
        name: string;
        createdAt: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        trigger: string;
        conditions: any;
        actions: any;
        isActive: boolean;
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        name: import("convex/values").VString<string, "required">;
        trigger: import("convex/values").VString<string, "required">;
        conditions: import("convex/values").VAny<any, "required", string>;
        actions: import("convex/values").VAny<any, "required", string>;
        isActive: import("convex/values").VBoolean<boolean, "required">;
        createdAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "name" | "createdAt" | "organizationId" | "trigger" | "conditions" | "actions" | "isActive" | `conditions.${string}` | `actions.${string}`>, {
        by_org: ["organizationId", "_creationTime"];
    }, {}, {}>;
    replyTemplates: import("convex/server").TableDefinition<import("convex/values").VObject<{
        shortcut?: string;
        name: string;
        organizationId: import("convex/values").GenericId<"organizations">;
        body: string;
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        name: import("convex/values").VString<string, "required">;
        body: import("convex/values").VString<string, "required">;
        shortcut: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "name" | "organizationId" | "body" | "shortcut">, {
        by_org: ["organizationId", "_creationTime"];
    }, {}, {}>;
    analyticsDaily: import("convex/server").TableDefinition<import("convex/values").VObject<{
        organizationId: import("convex/values").GenericId<"organizations">;
        impressions: number;
        date: string;
        engagements: number;
        followers: number;
        postsPublished: number;
        inboxReceived: number;
        inboxReplied: number;
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        date: import("convex/values").VString<string, "required">;
        impressions: import("convex/values").VFloat64<number, "required">;
        engagements: import("convex/values").VFloat64<number, "required">;
        followers: import("convex/values").VFloat64<number, "required">;
        postsPublished: import("convex/values").VFloat64<number, "required">;
        inboxReceived: import("convex/values").VFloat64<number, "required">;
        inboxReplied: import("convex/values").VFloat64<number, "required">;
    }, "required", "organizationId" | "impressions" | "date" | "engagements" | "followers" | "postsPublished" | "inboxReceived" | "inboxReplied">, {
        by_org_date: ["organizationId", "date", "_creationTime"];
    }, {}, {}>;
    aiRuns: import("convex/server").TableDefinition<import("convex/values").VObject<{
        output?: any;
        createdAt: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        status: string;
        createdBy: import("convex/values").GenericId<"users">;
        agentType: string;
        input: any;
        model: string;
        creditsCharged: number;
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        agentType: import("convex/values").VString<string, "required">;
        input: import("convex/values").VAny<any, "required", string>;
        output: import("convex/values").VAny<any, "optional", string>;
        model: import("convex/values").VString<string, "required">;
        creditsCharged: import("convex/values").VFloat64<number, "required">;
        status: import("convex/values").VString<string, "required">;
        createdBy: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        createdAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "createdAt" | "organizationId" | "status" | "createdBy" | "agentType" | "input" | "output" | "model" | "creditsCharged" | `input.${string}` | `output.${string}`>, {
        by_org: ["organizationId", "_creationTime"];
    }, {}, {}>;
    notifications: import("convex/server").TableDefinition<import("convex/values").VObject<{
        link?: string;
        type: string;
        createdAt: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        userId: import("convex/values").GenericId<"users">;
        title: string;
        body: string;
        read: boolean;
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        type: import("convex/values").VString<string, "required">;
        title: import("convex/values").VString<string, "required">;
        body: import("convex/values").VString<string, "required">;
        link: import("convex/values").VString<string | undefined, "optional">;
        read: import("convex/values").VBoolean<boolean, "required">;
        createdAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "type" | "createdAt" | "organizationId" | "userId" | "title" | "body" | "link" | "read">, {
        by_user_read: ["userId", "read", "createdAt", "_creationTime"];
    }, {}, {}>;
    auditLogs: import("convex/server").TableDefinition<import("convex/values").VObject<{
        metadata?: any;
        actorUserId?: import("convex/values").GenericId<"users">;
        resourceId?: string;
        createdAt: number;
        organizationId: import("convex/values").GenericId<"organizations">;
        actorType: string;
        action: string;
        resourceType: string;
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        actorUserId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        actorType: import("convex/values").VString<string, "required">;
        action: import("convex/values").VString<string, "required">;
        resourceType: import("convex/values").VString<string, "required">;
        resourceId: import("convex/values").VString<string | undefined, "optional">;
        metadata: import("convex/values").VAny<any, "optional", string>;
        createdAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "createdAt" | "organizationId" | "metadata" | `metadata.${string}` | "actorUserId" | "actorType" | "action" | "resourceType" | "resourceId">, {
        by_org_created: ["organizationId", "createdAt", "_creationTime"];
    }, {}, {}>;
    subscriptions: import("convex/server").TableDefinition<import("convex/values").VObject<{
        organizationId: import("convex/values").GenericId<"organizations">;
        status: string;
        stripeSubscriptionId: string;
        stripePriceId: string;
        currentPeriodEnd: number;
        cancelAtPeriodEnd: boolean;
    }, {
        organizationId: import("convex/values").VId<import("convex/values").GenericId<"organizations">, "required">;
        stripeSubscriptionId: import("convex/values").VString<string, "required">;
        stripePriceId: import("convex/values").VString<string, "required">;
        status: import("convex/values").VString<string, "required">;
        currentPeriodEnd: import("convex/values").VFloat64<number, "required">;
        cancelAtPeriodEnd: import("convex/values").VBoolean<boolean, "required">;
    }, "required", "organizationId" | "status" | "stripeSubscriptionId" | "stripePriceId" | "currentPeriodEnd" | "cancelAtPeriodEnd">, {
        by_org: ["organizationId", "_creationTime"];
    }, {}, {}>;
}, true>;
export default _default;
//# sourceMappingURL=schema.d.ts.map