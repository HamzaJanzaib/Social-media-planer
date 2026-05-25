"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { useOrg } from "@/components/org/org-context";
import { PLANS, type PlanId } from "@socialos/shared";
import { Suspense, useState } from "react";
import { CreditCard, Check } from "lucide-react";

function BillingContent() {
  const { activeOrgId } = useOrg();
  const searchParams = useSearchParams();
  const success = searchParams.get("success");
  const [loading, setLoading] = useState<PlanId | null>(null);

  const billing = useQuery(
    api.billing.getStatus,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  async function checkout(planId: PlanId) {
    if (!activeOrgId) return;
    setLoading(planId);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId: activeOrgId, planId }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (data.url) window.location.href = data.url;
      else alert(data.error ?? "Checkout failed");
    } finally {
      setLoading(null);
    }
  }

  async function openPortal() {
    if (!billing?.stripeCustomerId) return;
    const res = await fetch("/api/stripe/portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stripeCustomerId: billing.stripeCustomerId }),
    });
    const data = (await res.json()) as { url?: string };
    if (data.url) window.location.href = data.url;
  }

  if (!activeOrgId) return <div className="p-8">Select a workspace.</div>;

  return (
    <div className="p-8">
      <Link href="/dashboard/settings" className="text-sm text-indigo-600 hover:underline">
        ← Settings
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Billing</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Manage your subscription and usage limits.
      </p>

      {success && (
        <p className="mt-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-800">
          Subscription activated. Thank you!
        </p>
      )}

      {billing && (
        <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-5">
          <p className="text-sm text-zinc-500">Current plan</p>
          <p className="text-xl font-bold capitalize">{billing.planName}</p>
          <p className="mt-2 text-sm text-zinc-600">
            {billing.usage.scheduledPostsThisMonth} / {billing.limits.scheduledPostsPerMonth}{" "}
            posts scheduled · {billing.usage.aiCreditsUsed} / {billing.limits.aiCreditsPerMonth}{" "}
            AI credits
          </p>
          {billing.subscription && (
            <p className="mt-1 text-xs text-zinc-400">
              Status: {billing.subscription.status} · Renews{" "}
              {new Date(billing.subscription.currentPeriodEnd).toLocaleDateString()}
            </p>
          )}
          {billing.stripeCustomerId && (
            <button
              onClick={openPortal}
              className="mt-4 flex items-center gap-2 text-sm text-indigo-600 hover:underline"
            >
              <CreditCard className="h-4 w-4" />
              Manage subscription in Stripe
            </button>
          )}
        </div>
      )}

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {(Object.keys(PLANS) as PlanId[]).map((planId) => {
          const plan = PLANS[planId];
          const isCurrent = billing?.planId === planId;
          return (
            <div
              key={planId}
              className={`rounded-xl border p-6 ${
                isCurrent ? "border-indigo-500 ring-2 ring-indigo-100" : "border-zinc-200"
              } bg-white`}
            >
              <h3 className="font-semibold">{plan.name}</h3>
              <p className="mt-2 text-3xl font-bold">
                ${plan.priceMonthly}
                <span className="text-sm font-normal text-zinc-500">/mo</span>
              </p>
              <ul className="mt-4 space-y-2 text-sm text-zinc-600">
                <li>{plan.limits.socialAccounts} social accounts</li>
                <li>{plan.limits.scheduledPostsPerMonth} posts/month</li>
                <li>{plan.limits.aiCreditsPerMonth} AI credits</li>
              </ul>
              <button
                onClick={() => checkout(planId)}
                disabled={isCurrent || loading === planId}
                className="mt-6 w-full rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {isCurrent ? (
                  <span className="flex items-center justify-center gap-1">
                    <Check className="h-4 w-4" /> Current plan
                  </span>
                ) : loading === planId ? (
                  "Redirecting…"
                ) : (
                  "Upgrade"
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading…</div>}>
      <BillingContent />
    </Suspense>
  );
}
