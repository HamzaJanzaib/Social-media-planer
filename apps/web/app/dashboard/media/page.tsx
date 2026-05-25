"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";
import { useOrg } from "@/components/org/org-context";
import { FolderPlus, ImagePlus } from "lucide-react";

export default function MediaPage() {
  const { activeOrgId } = useOrg();
  const [folderName, setFolderName] = useState("");
  const [selectedFolder, setSelectedFolder] = useState<Id<"mediaFolders"> | null>(
    null
  );

  const folders = useQuery(
    api.media.listFolders,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  const assets = useQuery(
    api.media.listAssets,
    activeOrgId
      ? {
          organizationId: activeOrgId,
          folderId: selectedFolder ?? undefined,
        }
      : "skip"
  );

  const createFolder = useMutation(api.media.createFolder);
  const registerAsset = useMutation(api.media.registerAsset);
  const generateUploadUrl = useMutation(api.media.generateUploadUrl);
  const saveUploaded = useMutation(api.media.saveUploadedAsset);
  const [uploading, setUploading] = useState(false);

  async function handleNewFolder(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId || !folderName.trim()) return;
    await createFolder({ organizationId: activeOrgId, name: folderName.trim() });
    setFolderName("");
  }

  async function handleFileUpload(file: File) {
    if (!activeOrgId) return;
    setUploading(true);
    try {
      const uploadUrl = await generateUploadUrl({ organizationId: activeOrgId });
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
      await saveUploaded({
        organizationId: activeOrgId,
        storageId,
        name: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        folderId: selectedFolder ?? undefined,
      });
    } finally {
      setUploading(false);
    }
  }

  async function addPlaceholderAsset() {
    if (!activeOrgId) return;
    await registerAsset({
      organizationId: activeOrgId,
      name: `placeholder-${Date.now()}.png`,
      type: "image",
      mimeType: "image/png",
      cdnUrl: `https://picsum.photos/seed/${Date.now()}/400/400`,
      sizeBytes: 102400,
      folderId: selectedFolder as Doc<"mediaFolders">["_id"] | undefined,
      tags: ["demo"],
    });
  }

  if (!activeOrgId) {
    return <div className="p-8 text-zinc-500">No workspace selected.</div>;
  }

  return (
    <div className="p-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Media library</h1>
          <p className="text-sm text-zinc-500">Upload images and videos to Convex storage.</p>
        </div>
        <div className="flex gap-2">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white">
            <ImagePlus className="h-4 w-4" />
            {uploading ? "Uploading…" : "Upload file"}
            <input
              type="file"
              accept="image/*,video/*"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFileUpload(f);
                e.target.value = "";
              }}
            />
          </label>
          <button
            onClick={addPlaceholderAsset}
            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-zinc-50"
          >
            Demo asset
          </button>
        </div>
      </div>

      <div className="mt-8 flex gap-8">
        <aside className="w-48 shrink-0">
          <button
            onClick={() => setSelectedFolder(null)}
            className={`mb-1 w-full rounded-lg px-3 py-2 text-left text-sm ${
              !selectedFolder ? "bg-indigo-100 text-indigo-800" : "hover:bg-zinc-100"
            }`}
          >
            All assets
          </button>
          {folders?.map((f: Doc<"mediaFolders">) => (
            <button
              key={f._id}
              onClick={() => setSelectedFolder(f._id)}
              className={`mb-1 w-full rounded-lg px-3 py-2 text-left text-sm ${
                selectedFolder === f._id
                  ? "bg-indigo-100 text-indigo-800"
                  : "hover:bg-zinc-100"
              }`}
            >
              {f.name}
            </button>
          ))}
          <form onSubmit={handleNewFolder} className="mt-4 flex gap-1">
            <input
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="Folder"
              className="w-full rounded border border-zinc-200 px-2 py-1 text-xs"
            />
            <button type="submit" className="rounded bg-zinc-200 p-1">
              <FolderPlus className="h-4 w-4" />
            </button>
          </form>
        </aside>

        <div className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {!assets?.length && (
            <p className="col-span-full text-sm text-zinc-500">
              No assets yet. Add a demo asset or connect Drive (Phase 3).
            </p>
          )}
          {assets?.map((a: Doc<"mediaAssets">) => (
            <div
              key={a._id}
              className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm"
            >
              {a.type === "image" ? (
                <img
                  src={a.cdnUrl}
                  alt={a.name}
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <div className="flex aspect-square items-center justify-center bg-zinc-100 text-zinc-400">
                  {a.type}
                </div>
              )}
              <p className="truncate px-2 py-2 text-xs font-medium">{a.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
