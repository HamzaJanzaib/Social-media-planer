"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { useOrg } from "@/components/org/org-context";
export default function DeveloperPage() {
  const { activeOrgId } = useOrg();
  const [newKey, setNewKey] = useState<string | null>(null);
  const [keyName, setKeyName] = useState("Production");
  const [webhookUrl, setWebhookUrl] = useState("");

  const keys = useQuery(
    api.apiKeys.list,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );
  const webhooks = useQuery(
    api.webhooks.list,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  const createKey = useMutation(api.apiKeys.create);
  const revokeKey = useMutation(api.apiKeys.revoke);
  const createWebhook = useMutation(api.webhooks.create);
  const removeWebhook = useMutation(api.webhooks.remove);

  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL ?? "";
  const siteUrl = convexUrl.replace(".cloud", ".site");

  async function handleCreateKey(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId) return;
    const result = await createKey({
      organizationId: activeOrgId,
      name: keyName,
    });
    setNewKey(result.key);
  }

  async function handleWebhook(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId || !webhookUrl.trim()) return;
    await createWebhook({
      organizationId: activeOrgId,
      url: webhookUrl.trim(),
      events: ["post.published", "post.failed"],
    });
    setWebhookUrl("");
  }

  if (!activeOrgId) {
    return <div className="p-8">Select a workspace.</div>;
  }

  return (
    <div className="p-8">
      <Link href="/dashboard/settings" className="text-sm text-indigo-600 hover:underline">
        ← Settings
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Developer API</h1>
      <p className="mt-1 text-sm text-zinc-500">
        REST API v1 on your Convex deployment HTTP routes.
      </p>

      <section className="mt-8 max-w-2xl rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-sm">
        <h2 className="font-semibold">Base URL</h2>
        <code className="mt-2 block break-all rounded bg-white px-3 py-2 text-xs">
          {siteUrl || "https://your-deployment.convex.site"}
        </code>
        <ul className="mt-4 list-inside list-disc space-y-1 text-zinc-600">
          <li>
            <code>GET /health</code> — service health check
          </li>
          <li>
            <code>GET /api/v1/posts</code> — scope <code>posts:read</code>, query{" "}
            <code>status</code>, <code>limit</code>
          </li>
          <li>
            <code>POST /api/v1/posts</code> — scope <code>posts:write</code>, body{" "}
            <code>{`{ "content": { "body": "..." } }`}</code>
          </li>
          <li>
            <code>GET /resolve-domain?host=</code> — white-label domain lookup (public)
          </li>
        </ul>
        <p className="mt-4 text-xs text-zinc-500">
          Rate limit: 120 requests/min per API key. Webhooks fire on{" "}
          <code>post.published</code> and <code>post.failed</code>.
        </p>
      </section>

      <section className="mt-8 max-w-xl rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="font-semibold">API keys</h2>
        {newKey && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
            <p className="font-medium text-amber-900">Copy your key now — shown once:</p>
            <code className="mt-2 block break-all text-xs">{newKey}</code>
          </div>
        )}
        <ul className="mt-4 space-y-2">
          {keys?.map((k) => (
            <li
              key={k._id}
              className="flex items-center justify-between rounded border border-zinc-100 px-3 py-2 text-sm"
            >
              <span>
                {k.name} <span className="text-zinc-400">({k.prefix}…)</span>
              </span>
              <button
                onClick={() => revokeKey({ apiKeyId: k._id })}
                className="text-xs text-red-600"
              >
                Revoke
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={handleCreateKey} className="mt-4 flex gap-2">
          <input
            value={keyName}
            onChange={(e) => setKeyName(e.target.value)}
            className="flex-1 rounded-lg border px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
          >
            Create key
          </button>
        </form>
      </section>

      <section className="mt-8 max-w-xl rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="font-semibold">Outbound webhooks</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {webhooks?.map((w) => (
            <li key={w._id} className="flex justify-between rounded border px-3 py-2">
              <span className="truncate">{w.url}</span>
              <button
                onClick={() => removeWebhook({ webhookId: w._id })}
                className="text-xs text-red-600"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={handleWebhook} className="mt-4 flex gap-2">
          <input
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://your-app.com/webhooks/socialos"
            className="flex-1 rounded-lg border px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-lg border px-4 py-2 text-sm">
            Add
          </button>
        </form>
      </section>
    </div>
  );
}
