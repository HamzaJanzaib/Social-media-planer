"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { useOrg } from "@/components/org/org-context";

export default function WhiteLabelPage() {
  const { activeOrgId } = useOrg();
  const org = useQuery(
    api.organizations.get,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );
  const update = useMutation(api.organizations.updateWhiteLabel);

  const [logoUrl, setLogoUrl] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#6366f1");
  const [customDomain, setCustomDomain] = useState("");
  const [hideBranding, setHideBranding] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (org?.whiteLabel) {
      setLogoUrl(org.whiteLabel.logoUrl ?? "");
      setPrimaryColor(org.whiteLabel.primaryColor ?? "#6366f1");
      setCustomDomain(org.whiteLabel.customDomain ?? "");
      setHideBranding(org.whiteLabel.hideSocialOsBranding ?? false);
    }
  }, [org?.whiteLabel]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId) return;
    await update({
      organizationId: activeOrgId,
      logoUrl: logoUrl || undefined,
      primaryColor,
      customDomain: customDomain || undefined,
      hideSocialOsBranding: hideBranding,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="p-8">
      <Link href="/dashboard/settings" className="text-sm text-indigo-600 hover:underline">
        ← Settings
      </Link>
      <h1 className="mt-4 text-2xl font-bold">White-label</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Customize branding for agency client portals (Agency plan).
      </p>

      <form onSubmit={handleSave} className="mt-8 max-w-md space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Logo URL</label>
          <input
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Primary color</label>
          <input
            type="color"
            value={primaryColor}
            onChange={(e) => setPrimaryColor(e.target.value)}
            className="h-10 w-full"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Custom domain</label>
          <input
            value={customDomain}
            onChange={(e) => setCustomDomain(e.target.value)}
            placeholder="app.youragency.com"
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-zinc-400">
            Point a CNAME to your Vercel deployment (e.g. <code>cname.vercel-dns.com</code>).
          </p>
        </div>
        {customDomain && (
          <div className="rounded-lg bg-zinc-50 p-4 text-xs text-zinc-600 space-y-2">
            <p className="font-medium text-zinc-800">DNS checklist</p>
            <ol className="list-decimal pl-4 space-y-1">
              <li>Add domain in Vercel → Project → Settings → Domains</li>
              <li>Create CNAME: <strong>{customDomain}</strong> → Vercel target</li>
              <li>Save branding here — middleware resolves org by host</li>
              <li>Users on this domain auto-select workspace via cookie</li>
            </ol>
          </div>
        )}
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={hideBranding}
            onChange={(e) => setHideBranding(e.target.checked)}
          />
          Hide SocialOS branding
        </label>
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
        >
          {saved ? "Saved!" : "Save branding"}
        </button>
      </form>
    </div>
  );
}
