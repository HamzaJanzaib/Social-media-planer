"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Doc } from "convex/_generated/dataModel";
import { useOrg } from "@/components/org/org-context";

export default function CampaignsPage() {
  const { activeOrgId } = useOrg();
  const [name, setName] = useState("");
  const [color, setColor] = useState("#6366f1");

  const campaigns = useQuery(
    api.campaigns.list,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  const create = useMutation(api.campaigns.create);
  const remove = useMutation(api.campaigns.remove);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId || !name.trim()) return;
    await create({
      organizationId: activeOrgId,
      name: name.trim(),
      color,
    });
    setName("");
  }

  if (!activeOrgId) {
    return <div className="p-8 text-zinc-500">No workspace selected.</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Campaigns</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Group posts into launches and track progress.
      </p>

      <form onSubmit={handleCreate} className="mt-6 flex flex-wrap gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Campaign name"
          className="rounded-lg border border-zinc-200 px-3 py-2 text-sm"
        />
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="h-10 w-12"
        />
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
        >
          Create campaign
        </button>
      </form>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {campaigns?.map((c: Doc<"campaigns">) => (
          <div
            key={c._id}
            className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm"
            style={{ borderTopColor: c.color ?? "#6366f1", borderTopWidth: 4 }}
          >
            <h3 className="font-semibold">{c.name}</h3>
            <p className="mt-1 text-xs capitalize text-zinc-500">{c.status}</p>
            {c.description && (
              <p className="mt-2 text-sm text-zinc-600">{c.description}</p>
            )}
            <button
              onClick={() => remove({ campaignId: c._id })}
              className="mt-4 text-xs text-red-600 hover:underline"
            >
              Delete
            </button>
          </div>
        ))}
        {!campaigns?.length && (
          <p className="text-sm text-zinc-500">No campaigns yet.</p>
        )}
      </div>
    </div>
  );
}
