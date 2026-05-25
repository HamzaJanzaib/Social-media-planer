"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Doc } from "convex/_generated/dataModel";
import { useOrg } from "@/components/org/org-context";

export default function AnalyticsReportsPage() {
  const { activeOrgId } = useOrg();
  const schedules = useQuery(
    api.reports.listSchedules,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );
  const snapshots = useQuery(
    api.reports.listSnapshots,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );
  const upsert = useMutation(api.reports.upsertSchedule);

  const [email, setEmail] = useState("");
  const [frequency, setFrequency] = useState<"weekly" | "monthly">("weekly");
  const [saved, setSaved] = useState(false);

  if (!activeOrgId) {
    return <div className="p-8">Select a workspace.</div>;
  }

  const activeSchedule = schedules?.[0];

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId || !email.trim()) return;
    await upsert({
      organizationId: activeOrgId,
      email: email.trim(),
      frequency,
      isActive: true,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="p-8 max-w-2xl">
      <Link href="/dashboard/analytics" className="text-sm text-indigo-600 hover:underline">
        ← Analytics
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Scheduled reports</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Weekly or monthly snapshots delivered as in-app notifications (email integration ready).
      </p>

      <form onSubmit={handleSave} className="mt-8 space-y-4 rounded-xl border bg-white p-6">
        <div>
          <label className="mb-1 block text-sm font-medium">Report email</label>
          <input
            type="email"
            value={email || activeSchedule?.email || ""}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="team@company.com"
            className="w-full rounded-lg border px-3 py-2 text-sm"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Frequency</label>
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as "weekly" | "monthly")}
            className="w-full rounded-lg border px-3 py-2 text-sm"
          >
            <option value="weekly">Weekly (Mondays 08:00 UTC)</option>
            <option value="monthly">Monthly (1st, 08:00 UTC)</option>
          </select>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
        >
          {saved ? "Saved" : "Save schedule"}
        </button>
      </form>

      <section className="mt-10">
        <h2 className="font-semibold">Report history</h2>
        <ul className="mt-4 space-y-2">
          {snapshots?.length === 0 && (
            <li className="text-sm text-zinc-500">No reports generated yet.</li>
          )}
          {snapshots?.map((s: Doc<"reportSnapshots">) => (
            <li
              key={s._id}
              className="rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm"
            >
              <p className="font-medium">
                {s.periodStart} → {s.periodEnd}
              </p>
              <p className="mt-1 text-zinc-600">
                {s.summary.impressions.toLocaleString()} impressions ·{" "}
                {s.summary.engagements.toLocaleString()} engagements ·{" "}
                {s.summary.engagementRate}% rate
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
