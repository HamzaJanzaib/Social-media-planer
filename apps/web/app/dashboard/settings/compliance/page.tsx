"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { useOrg } from "@/components/org/org-context";
import { Shield } from "lucide-react";

export default function CompliancePage() {
  const { activeOrgId } = useOrg();
  const org = useQuery(
    api.organizations.get,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );
  const update = useMutation(api.organizations.updateCompliance);

  const [hipaaMode, setHipaaMode] = useState(false);
  const [slackWebhook, setSlackWebhook] = useState("");

  useEffect(() => {
    if (org?.settings) {
      setHipaaMode(org.settings.hipaaMode ?? false);
      setSlackWebhook(org.settings.slackWebhookUrl ?? "");
    }
  }, [org?.settings]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId) return;
    await update({
      organizationId: activeOrgId,
      hipaaMode,
      slackWebhookUrl: slackWebhook || undefined,
    });
    alert("Compliance settings saved");
  }

  return (
    <div className="p-8">
      <Link href="/dashboard/settings" className="text-sm text-indigo-600 hover:underline">
        ← Settings
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Compliance & alerts</h1>

      <form onSubmit={handleSave} className="mt-8 max-w-lg space-y-6">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <Shield className="h-6 w-6 text-amber-600" />
            <div>
              <label className="flex items-center gap-2 font-medium text-amber-900">
                <input
                  type="checkbox"
                  checked={hipaaMode}
                  onChange={(e) => setHipaaMode(e.target.checked)}
                />
                HIPAA mode
              </label>
              <p className="mt-2 text-sm text-amber-800">
                Disables cloud AI processing on captions and sensitive content.
                Use for regulated healthcare workspaces.
              </p>
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Slack incoming webhook URL
          </label>
          <input
            value={slackWebhook}
            onChange={(e) => setSlackWebhook(e.target.value)}
            placeholder="https://hooks.slack.com/services/..."
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-zinc-500">
            Receives alerts when posts publish and other key events.
          </p>
        </div>

        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
        >
          Save
        </button>
      </form>
    </div>
  );
}
