export declare const listFolders: import("convex/server").RegisteredQuery<"public", {
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<{
    _id: import("convex/values").GenericId<"mediaFolders">;
    _creationTime: number;
    parentId?: import("convex/values").GenericId<"mediaFolders">;
    name: string;
    organizationId: import("convex/values").GenericId<"organizations">;
}[]>>;
export declare const listAssets: import("convex/server").RegisteredQuery<"public", {
    folderId?: import("convex/values").GenericId<"mediaFolders">;
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<{
    _id: import("convex/values").GenericId<"mediaAssets">;
    _creationTime: number;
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
}[]>>;
export declare const createFolder: import("convex/server").RegisteredMutation<"public", {
    parentId?: import("convex/values").GenericId<"mediaFolders">;
    name: string;
    organizationId: import("convex/values").GenericId<"organizations">;
}, Promise<import("convex/values").GenericId<"mediaFolders">>>;
export declare const registerAsset: import("convex/server").RegisteredMutation<"public", {
    tags?: string[];
    folderId?: import("convex/values").GenericId<"mediaFolders">;
    type: "image" | "video" | "document";
    name: string;
    organizationId: import("convex/values").GenericId<"organizations">;
    mimeType: string;
    cdnUrl: string;
    sizeBytes: number;
}, Promise<import("convex/values").GenericId<"mediaAssets">>>;
//# sourceMappingURL=media.d.ts.map