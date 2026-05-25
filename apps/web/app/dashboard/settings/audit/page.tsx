"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { useOrg } from "@/components/org/org-context";
import { format } from "date-fns";

export default function AuditPage() {
  const { activeOrgId } = useOrg();
  const logs = useQuery(
    api.audit.list,
    activeOrgId ? { organizationId: activeOrgId, limit: 100 } : "skip"
  );
  const csv = useQuery(
    api.audit.exportCsv,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  function downloadCsv() {
    if (!csv) return;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `socialos-audit-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-8">
      <Link href="/dashboard/settings" className="text-sm text-indigo-600 hover:underline">
        ← Settings
      </Link>
      <div className="mt-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Audit log</h1>
          <p className="text-sm text-zinc-500">Immutable activity trail for compliance.</p>
        </div>
        <button
          onClick={downloadCsv}
          disabled={!csv}
          className="rounded-lg border border-zinc-200 px-4 py-2 text-sm hover:bg-zinc-50 disabled:opacity-50"
        >
          Export CSV
        </button>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-zinc-50 text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Resource</th>
              <th className="px-4 py-3">Actor</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {logs?.map((log) => (
              <tr key={log._id}>
                <td className="px-4 py-3 text-zinc-500">
                  {format(log.createdAt, "MMM d, HH:mm")}
                </td>
                <td className="px-4 py-3 font-mono text-xs">{log.action}</td>
                <td className="px-4 py-3">
                  {log.resourceType}
                  {log.resourceId && (
                    <span className="ml-1 text-zinc-400">#{log.resourceId.slice(-6)}</span>
                  )}
                </td>
                <td className="px-4 py-3 capitalize">{log.actorType}</td>
              </tr>
            ))}
            {!logs?.length && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-zinc-500">
                  No audit events yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
