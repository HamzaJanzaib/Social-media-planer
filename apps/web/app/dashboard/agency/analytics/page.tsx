"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { useOrg } from "@/components/org/org-context";

export default function AgencyAnalyticsPage() {
  const { activeOrgId } = useOrg();
  const org = useQuery(
    api.organizations.get,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );
  const rollup = useQuery(
    api.agency.clientAnalyticsRollup,
    activeOrgId && org?.type === "agency"
      ? { agencyOrganizationId: activeOrgId }
      : "skip"
  );

  if (!activeOrgId) {
    return <div className="p-8">Select a workspace.</div>;
  }

  if (org?.type !== "agency") {
    return (
      <div className="p-8">
        <p className="text-zinc-500">Agency analytics requires an agency workspace.</p>
        <Link href="/dashboard/agency" className="mt-4 text-sm text-indigo-600">
          Go to Agency
        </Link>
      </div>
    );
  }

  const totals = rollup?.reduce(
    (acc, c) => ({
      impressions: acc.impressions + c.impressions,
      engagements: acc.engagements + c.engagements,
      posts: acc.posts + c.postsPublished,
    }),
    { impressions: 0, engagements: 0, posts: 0 }
  );

  return (
    <div className="p-8">
      <Link href="/dashboard/agency" className="text-sm text-indigo-600 hover:underline">
        ← Agency
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Client analytics rollup</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Combined performance across all client workspaces (last 30 days).
      </p>

      {totals && (
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Kpi label="Total impressions" value={totals.impressions.toLocaleString()} />
          <Kpi label="Total engagements" value={totals.engagements.toLocaleString()} />
          <Kpi label="Posts published" value={String(totals.posts)} />
        </div>
      )}

      <table className="mt-10 w-full max-w-3xl text-sm">
        <thead>
          <tr className="border-b text-left text-zinc-500">
            <th className="py-2">Client</th>
            <th className="py-2">Impressions</th>
            <th className="py-2">Engagements</th>
            <th className="py-2">Rate</th>
          </tr>
        </thead>
        <tbody>
          {rollup?.map((c) => (
            <tr key={c.clientId} className="border-b border-zinc-100">
              <td className="py-3 font-medium">{c.clientName}</td>
              <td className="py-3">{c.impressions.toLocaleString()}</td>
              <td className="py-3">{c.engagements.toLocaleString()}</td>
              <td className="py-3">{c.engagementRate}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-white p-5">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}
