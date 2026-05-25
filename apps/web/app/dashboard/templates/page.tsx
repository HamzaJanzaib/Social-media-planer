"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useOrg } from "@/components/org/org-context";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function TemplatesPage() {
  const { activeOrgId } = useOrg();
  const router = useRouter();
  const templates = useQuery(
    api.templates.list,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );
  const create = useMutation(api.templates.create);
  const remove = useMutation(api.templates.remove);
  const apply = useMutation(api.templates.applyToDraft);

  const [name, setName] = useState("");
  const [body, setBody] = useState("");

  if (!activeOrgId) {
    return <div className="p-8">Select a workspace.</div>;
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId) return;
    await create({ organizationId: activeOrgId, name, body });
    setName("");
    setBody("");
  }

  return (
    <div className="p-8 max-w-2xl">
      <Link href="/dashboard/calendar" className="text-sm text-indigo-600 hover:underline">
        ← Calendar
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Post templates</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Reusable copy for faster content creation.
      </p>

      <form onSubmit={handleCreate} className="mt-8 space-y-3 rounded-xl border bg-white p-6">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Template name"
          className="w-full rounded-lg border px-3 py-2 text-sm"
          required
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Post body…"
          rows={4}
          className="w-full rounded-lg border px-3 py-2 text-sm"
          required
        />
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
        >
          Save template
        </button>
      </form>

      <ul className="mt-8 space-y-2">
        {templates?.map((t) => (
          <li
            key={t._id}
            className="rounded-xl border bg-white px-4 py-3"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-sm">{t.name}</p>
                <p className="mt-1 text-xs text-zinc-500 line-clamp-2">{t.body}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  onClick={async () => {
                    const postId = await apply({
                      templateId: t._id,
                      organizationId: activeOrgId,
                    });
                    router.push("/dashboard/calendar");
                    void postId;
                  }}
                  className="text-xs text-indigo-600"
                >
                  Use
                </button>
                <button
                  onClick={() => remove({ templateId: t._id as Id<"postTemplates"> })}
                  className="text-xs text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
