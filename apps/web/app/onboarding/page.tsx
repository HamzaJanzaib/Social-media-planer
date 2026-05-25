"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "convex/_generated/api";
import { INDUSTRIES } from "@socialos/shared";
import { useConvexSession } from "@/hooks/use-convex-session";

export default function OnboardingPage() {
  const router = useRouter();
  const { isLoading, authReady, ensureReady, authSetupHint } = useConvexSession();
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("invite");
  const createOrg = useMutation(api.organizations.create);
  const acceptInvite = useMutation(api.members.acceptInvite);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("business");
  const [timezone, setTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!inviteToken || !authReady) return;
    (async () => {
      try {
        await ensureReady();
        const orgId = await acceptInvite({ token: inviteToken });
        localStorage.setItem("socialos_active_org", orgId);
        router.push("/dashboard/calendar");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to accept invite");
      }
    })();
  }, [inviteToken, authReady, ensureReady, acceptInvite, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await ensureReady();
      if (inviteToken) {
        const orgId = await acceptInvite({ token: inviteToken });
        localStorage.setItem("socialos_active_org", orgId);
        router.push("/dashboard/calendar");
        return;
      }
      const orgId = await createOrg({
        name: name.trim(),
        industry,
        timezone,
        type: "business",
      });
      localStorage.setItem("socialos_active_org", orgId);
      router.push("/dashboard/calendar");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create workspace");
    } finally {
      setLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
        <p className="text-sm text-zinc-600">Connecting to your account…</p>
      </div>
    );
  }

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-8 text-sm text-amber-900">
          <h1 className="text-lg font-semibold">Authentication setup required</h1>
          <p className="mt-3">{authSetupHint}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-zinc-900">Create your workspace</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Set up your organization to start scheduling content.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              Workspace name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Acme Marketing"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              Industry
            </label>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            >
              {INDUSTRIES.map((ind) => (
                <option key={ind.value} value={ind.value}>
                  {ind.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              Timezone
            </label>
            <input
              type="text"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !authReady}
            className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Creating…" : "Continue to dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
