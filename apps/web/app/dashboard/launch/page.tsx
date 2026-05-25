"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useOrg } from "@/components/org/org-context";
import { CheckCircle2, Circle, Rocket } from "lucide-react";

export default function LaunchCenterPage() {
  const { activeOrgId } = useOrg();
  const org = useQuery(
    api.organizations.get,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );
  const accounts = useQuery(
    api.socialAccounts.list,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );
  const playbooks = useQuery(api.playbooks.list, {});

  if (!activeOrgId) {
    return <div className="p-8">Select a workspace.</div>;
  }

  const connectedCount =
    accounts?.filter((a) => a.status === "active").length ?? 0;
  const hasIndustry = Boolean(org?.industry);
  const hasPlan = Boolean(org?.planId && org.planId !== "starter");

  const checks = [
    { label: "Workspace created", done: true },
    {
      label: "Social account connected",
      done: connectedCount > 0,
      hint: "Connect in Integrations",
    },
    {
      label: "Industry playbook applied",
      done: hasIndustry,
      hint: "Pick an industry below",
    },
    {
      label: "Paid plan (optional)",
      done: hasPlan,
      hint: "Upgrade in Billing",
    },
  ];

  const readyScore = checks.filter((c) => c.done).length;

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center gap-3">
        <Rocket className="h-8 w-8 text-indigo-600" />
        <div>
          <h1 className="text-2xl font-bold">Launch center</h1>
          <p className="text-sm text-zinc-500">
            Production readiness — {readyScore}/{checks.length} complete
          </p>
        </div>
      </div>

      <ul className="mt-8 space-y-3">
        {checks.map((c) => (
          <li
            key={c.label}
            className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-5 py-4"
          >
            {c.done ? (
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            ) : (
              <Circle className="h-5 w-5 text-zinc-300" />
            )}
            <div>
              <p className="font-medium text-sm">{c.label}</p>
              {!c.done && c.hint && (
                <p className="text-xs text-zinc-500">{c.hint}</p>
              )}
            </div>
          </li>
        ))}
      </ul>

      <section className="mt-10 rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="font-semibold">Industry playbooks</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Apply templates for reply shortcuts and brand voice.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {playbooks?.map((pb) => (
            <PlaybookCard
              key={pb.industry}
              organizationId={activeOrgId}
              industry={pb.industry}
              label={pb.label}
              active={org?.industry === pb.industry}
            />
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-xl bg-zinc-900 p-6 text-white">
        <h2 className="font-semibold">System health</h2>
        <ul className="mt-3 space-y-1 text-sm text-zinc-300">
          <li>Convex: connected via NEXT_PUBLIC_CONVEX_URL</li>
          <li>Publish: Meta, LinkedIn, X adapters + platform stubs</li>
          <li>API rate limit: 120 requests/min per API key</li>
          <li>Stripe: signature verified in Next.js webhook</li>
        </ul>
      </section>
    </div>
  );
}

function PlaybookCard({
  organizationId,
  industry,
  label,
  active,
}: {
  organizationId: Id<"organizations">;
  industry: string;
  label: string;
  active: boolean;
}) {
  const apply = useMutation(api.playbooks.apply);

  return (
    <button
      type="button"
      disabled={active}
      onClick={() => apply({ organizationId, industry })}
      className="rounded-lg border border-zinc-200 px-4 py-3 text-left text-sm hover:bg-zinc-50 disabled:opacity-60"
    >
      <p className="font-medium">{label}</p>
      <p className="text-xs text-zinc-500">
        {active ? "Applied" : "Apply playbook"}
      </p>
    </button>
  );
}
