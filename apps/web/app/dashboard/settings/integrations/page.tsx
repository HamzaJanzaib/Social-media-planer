"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { useOrg } from "@/components/org/org-context";
import Link from "next/link";
import { PLATFORMS } from "@socialos/shared";

export default function IntegrationsPage() {
  const { activeOrgId } = useOrg();
  const searchParams = useSearchParams();
  const connected = searchParams.get("connected");
  const error = searchParams.get("error");

  const accounts = useQuery(
    api.socialAccounts.list,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  const connectDemo = useMutation(api.socialAccounts.connectDemo);
  const disconnect = useMutation(api.socialAccounts.disconnect);
  const connectGoogle = useMutation(api.integrations.connectGoogle);
  const connectHubspot = useMutation(api.hubspot.connect);
  const syncHubspot = useAction(api.hubspot.syncContacts);
  const exportSheets = useAction(api.integrations.exportAnalyticsToSheet);
  const importSheet = useAction(api.integrations.importPostsFromSheet);

  const [googleToken, setGoogleToken] = useState("");
  const [hubspotToken, setHubspotToken] = useState("");
  const [hubspotMsg, setHubspotMsg] = useState<string | null>(null);
  const [sheetId, setSheetId] = useState("");
  const [importCsv, setImportCsv] = useState("");
  const [exportResult, setExportResult] = useState<string | null>(null);

  if (!activeOrgId) {
    return <div className="p-8">Select a workspace.</div>;
  }

  return (
    <div className="p-8">
      <Link href="/dashboard/settings" className="text-sm text-indigo-600 hover:underline">
        ← Settings
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Social integrations</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Connect accounts to schedule and publish content.
      </p>

      {connected && (
        <p className="mt-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-800">
          Account connected successfully.
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="mt-8 space-y-3 max-w-xl">
        {PLATFORMS.slice(0, 6).map((platform) => {
          const account = accounts?.find((a) => a.platform === platform);
          const isConnected = account?.status === "active";

          return (
            <div
              key={platform}
              className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-5 py-4"
            >
              <div>
                <p className="font-medium capitalize">{platform}</p>
                <p className="text-xs text-zinc-500">
                  {isConnected
                    ? account?.displayName ?? "Connected"
                    : "Not connected"}
                </p>
              </div>
              <div className="flex gap-2">
                {platform === "instagram" || platform === "facebook" ? (
                  <a
                    href={`/api/oauth/meta?organizationId=${activeOrgId}`}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
                  >
                    OAuth
                  </a>
                ) : null}
                {platform === "linkedin" ? (
                  <a
                    href={`/api/oauth/linkedin?organizationId=${activeOrgId}`}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
                  >
                    OAuth
                  </a>
                ) : null}
                {platform === "x" ? (
                  <a
                    href={`/api/oauth/x?organizationId=${activeOrgId}`}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
                  >
                    OAuth
                  </a>
                ) : null}
                {platform === "tiktok" ? (
                  <a
                    href={`/api/oauth/tiktok?organizationId=${activeOrgId}`}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
                  >
                    OAuth
                  </a>
                ) : null}
                {platform === "youtube" ? (
                  <a
                    href={`/api/oauth/youtube?organizationId=${activeOrgId}`}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
                  >
                    OAuth
                  </a>
                ) : null}
                {!isConnected ? (
                  <button
                    onClick={() =>
                      connectDemo({
                        organizationId: activeOrgId,
                        platform: platform as
                          | "instagram"
                          | "facebook"
                          | "linkedin"
                          | "x"
                          | "tiktok"
                          | "youtube",
                      })
                    }
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white"
                  >
                    Demo connect
                  </button>
                ) : (
                  <button
                    onClick={() => account && disconnect({ socialAccountId: account._id })}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-600"
                  >
                    Disconnect
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <section className="mt-10 max-w-xl rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="font-semibold">HubSpot CRM</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Sync SocialOS CRM contacts to HubSpot.
        </p>
        <div className="mt-4 space-y-3">
          <input
            value={hubspotToken}
            onChange={(e) => setHubspotToken(e.target.value)}
            placeholder="HubSpot private app access token"
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          <button
            onClick={() =>
              connectHubspot({
                organizationId: activeOrgId,
                accessToken: hubspotToken,
              })
            }
            className="rounded-lg border px-4 py-2 text-sm"
          >
            Save HubSpot connection
          </button>
          <button
            onClick={async () => {
              const r = await syncHubspot({ organizationId: activeOrgId });
              setHubspotMsg(r.message);
            }}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
          >
            Sync contacts
          </button>
          {hubspotMsg && (
            <p className="text-sm text-zinc-600">{hubspotMsg}</p>
          )}
        </div>
      </section>

      <section className="mt-10 max-w-xl rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="font-semibold">Google Sheets</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Export analytics or import post drafts from a spreadsheet.
        </p>
        <a
          href={`/api/oauth/google?organizationId=${activeOrgId}`}
          className="mt-3 inline-block rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium hover:bg-zinc-50"
        >
          Connect with Google OAuth
        </a>
        <div className="mt-4 space-y-3">
          <input
            value={googleToken}
            onChange={(e) => setGoogleToken(e.target.value)}
            placeholder="Or paste access token (dev)"
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          <input
            value={sheetId}
            onChange={(e) => setSheetId(e.target.value)}
            placeholder="Spreadsheet ID"
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          <button
            onClick={() =>
              connectGoogle({
                organizationId: activeOrgId,
                accessToken: googleToken,
                spreadsheetId: sheetId,
              })
            }
            className="rounded-lg border px-4 py-2 text-sm"
          >
            Save Google connection
          </button>
          <button
            onClick={async () => {
              const r = await exportSheets({ organizationId: activeOrgId });
              setExportResult(r.csvPreview);
            }}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
          >
            Export analytics to sheet
          </button>
          {exportResult && (
            <pre className="max-h-32 overflow-auto rounded bg-zinc-50 p-2 text-xs">
              {exportResult}
            </pre>
          )}
          <textarea
            value={importCsv}
            onChange={(e) => setImportCsv(e.target.value)}
            placeholder="Paste post bodies, one per line"
            rows={4}
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          <button
            onClick={async () => {
              const rows = importCsv
                .split("\n")
                .filter(Boolean)
                .map((line) => ({ body: line }));
              const r = await importSheet({ organizationId: activeOrgId, rows });
              alert(`Created ${r.created} drafts`);
            }}
            className="rounded-lg border px-4 py-2 text-sm"
          >
            Import as drafts
          </button>
        </div>
      </section>
    </div>
  );
}
