"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";
import { useOrg } from "@/components/org/org-context";
import { Building2 } from "lucide-react";

export default function AgencyPage() {
  const { activeOrgId, activeOrg, setActiveOrgId } = useOrg();
  const org = useQuery(
    api.organizations.get,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  const clients = useQuery(
    api.agency.listClients,
    activeOrgId && org?.type === "agency"
      ? { agencyOrganizationId: activeOrgId }
      : "skip"
  );

  const createClient = useMutation(api.agency.createClient);
  const convertToAgency = useMutation(api.agency.convertToAgency);

  const [clientName, setClientName] = useState("");
  const [loading, setLoading] = useState(false);

  if (!activeOrgId) {
    return <div className="p-8 text-zinc-500">No workspace selected.</div>;
  }

  if (org?.type !== "agency") {
    return (
      <div className="p-8">
        <div className="mx-auto max-w-lg rounded-2xl border border-zinc-200 bg-white p-8 text-center">
          <Building2 className="mx-auto h-12 w-12 text-indigo-400" />
          <h1 className="mt-4 text-xl font-bold">Agency mode</h1>
          <p className="mt-2 text-sm text-zinc-600">
            Convert this workspace to an agency to manage multiple client accounts.
          </p>
          <button
            onClick={() => convertToAgency({ organizationId: activeOrgId })}
            className="mt-6 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
          >
            Convert to agency
          </button>
        </div>
      </div>
    );
  }

  async function handleCreateClient(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId || !clientName.trim()) return;
    setLoading(true);
    try {
      await createClient({
        agencyOrganizationId: activeOrgId,
        name: clientName.trim(),
      });
      setClientName("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Agency clients</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage client workspaces under {activeOrg?.name}
          </p>
        </div>
        <a
          href="/dashboard/agency/analytics"
          className="shrink-0 rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50"
        >
          Client analytics
        </a>
      </div>

      <form onSubmit={handleCreateClient} className="mt-6 flex max-w-md gap-2">
        <input
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="Client workspace name"
          className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Add client
        </button>
      </form>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {clients?.map((client: Doc<"organizations">) => (
          <div
            key={client._id}
            className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm"
          >
            <h3 className="font-semibold">{client.name}</h3>
            <p className="text-xs text-zinc-500">{client.slug}</p>
            <button
              onClick={() => setActiveOrgId(client._id as Id<"organizations">)}
              className="mt-4 text-sm font-medium text-indigo-600 hover:underline"
            >
              Switch to client →
            </button>
          </div>
        ))}
        {!clients?.length && (
          <p className="text-sm text-zinc-500">No clients yet. Add your first client above.</p>
        )}
      </div>
    </div>
  );
}
