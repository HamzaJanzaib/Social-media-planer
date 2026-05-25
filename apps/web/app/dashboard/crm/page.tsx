"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Doc } from "convex/_generated/dataModel";
import { useOrg } from "@/components/org/org-context";
import { getPipelineForIndustry } from "@socialos/shared";
export default function CrmPage() {
  const { activeOrgId, activeOrg } = useOrg();
  const [name, setName] = useState("");
  const pipeline = getPipelineForIndustry(activeOrg?.industry);

  const contacts = useQuery(
    api.crm.listContacts,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  const createContact = useMutation(api.crm.createContact);
  const updateStage = useMutation(api.crm.updateStage);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId || !name.trim()) return;
    await createContact({
      organizationId: activeOrgId,
      displayName: name.trim(),
      stage: pipeline.stages[0]?.id ?? "lead",
    });
    setName("");
  }

  if (!activeOrgId) {
    return <div className="p-8 text-zinc-500">No workspace selected.</div>;
  }

  const byStage = pipeline.stages.map((stage) => ({
    ...stage,
    contacts: contacts?.filter((c: Doc<"crmContacts">) => c.stage === stage.id) ?? [],
  }));

  return (
    <div className="p-8">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">CRM</h1>
          <p className="text-sm text-zinc-500">
            {pipeline.label} pipeline — drag contacts between stages (click stage to move)
          </p>
        </div>
        <form onSubmit={handleCreate} className="flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New contact name"
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
          >
            Add
          </button>
        </form>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {byStage.map((col) => (
          <div
            key={col.id}
            className="w-64 shrink-0 rounded-xl border border-zinc-200 bg-zinc-100/50 p-3"
          >
            <h3 className="mb-3 text-sm font-semibold text-zinc-700">
              {col.label}
              <span className="ml-2 text-zinc-400">({col.contacts.length})</span>
            </h3>
            <ul className="space-y-2">
              {col.contacts.map((c: Doc<"crmContacts">) => (
                <li
                  key={c._id}
                  className="rounded-lg border border-zinc-200 bg-white p-3 shadow-sm"
                >
                  <p className="font-medium text-sm">{c.displayName}</p>
                  {c.email && (
                    <p className="text-xs text-zinc-500">{c.email}</p>
                  )}
                  {c.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {c.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-indigo-50 px-1.5 text-xs text-indigo-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1">
                    {pipeline.stages
                      .filter((s) => s.id !== col.id)
                      .map((s) => (
                        <button
                          key={s.id}
                          onClick={() =>
                            updateStage({ contactId: c._id, stage: s.id })
                          }
                          className="rounded border border-zinc-200 px-1.5 py-0.5 text-xs hover:bg-zinc-50"
                        >
                          → {s.label}
                        </button>
                      ))}
                  </div>
                </li>
              ))}
              {!col.contacts.length && (
                <li className="py-4 text-center text-xs text-zinc-400">Empty</li>
              )}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
