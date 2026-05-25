"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useOrg } from "@/components/org/org-context";

const ROLE_OPTIONS = [
  "admin",
  "strategist",
  "creator",
  "community_manager",
  "analyst",
  "client_reviewer",
  "viewer",
] as const;

export default function TeamPage() {
  const { activeOrgId } = useOrg();
  const members = useQuery(
    api.members.list,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );
  const invite = useMutation(api.members.invite);
  const revokeInvite = useMutation(api.members.revokeInvite);
  const updateRole = useMutation(api.members.updateRole);
  const removeMember = useMutation(api.members.removeMember);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<string>("creator");
  const [inviteLink, setInviteLink] = useState<string | null>(null);

  if (!activeOrgId) {
    return <div className="p-8">Select a workspace.</div>;
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId) return;
    const { token } = await invite({
      organizationId: activeOrgId,
      email,
      role,
    });
    const base = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin;
    setInviteLink(`${base}/onboarding?invite=${token}`);
    setEmail("");
  }

  return (
    <div className="p-8 max-w-2xl">
      <Link href="/dashboard/settings" className="text-sm text-indigo-600 hover:underline">
        ← Settings
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Team</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Invite teammates and manage roles.
      </p>

      <form onSubmit={handleInvite} className="mt-8 flex flex-wrap gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="colleague@company.com"
          className="flex-1 min-w-[200px] rounded-lg border px-3 py-2 text-sm"
          required
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
        >
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r}>
              {r.replace(/_/g, " ")}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
        >
          Invite
        </button>
      </form>

      {inviteLink && (
        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm">
          <p className="font-medium text-green-800">Invite link (copy & share):</p>
          <code className="mt-2 block break-all text-xs">{inviteLink}</code>
        </div>
      )}

      <ul className="mt-8 space-y-2">
        {members?.map((m) => (
          <li
            key={m.kind === "member" ? m.membershipId : m.inviteId}
            className="flex items-center justify-between rounded-xl border bg-white px-4 py-3 text-sm"
          >
            <div>
              <p className="font-medium">
                {m.kind === "member" ? m.name ?? m.email : m.email}
              </p>
              <p className="text-xs text-zinc-500 capitalize">
                {m.role} · {m.status}
              </p>
            </div>
            {m.kind === "member" && m.role !== "owner" ? (
              <div className="flex gap-2">
                <select
                  value={m.role}
                  onChange={(e) =>
                    updateRole({
                      membershipId: m.membershipId as Id<"organizationMembers">,
                      role: e.target.value,
                    })
                  }
                  className="rounded border px-2 py-1 text-xs"
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() =>
                    removeMember({
                      membershipId: m.membershipId as Id<"organizationMembers">,
                    })
                  }
                  className="text-xs text-red-600"
                >
                  Remove
                </button>
              </div>
            ) : m.kind === "invite" ? (
              <button
                onClick={() =>
                  revokeInvite({ inviteId: m.inviteId as Id<"orgInvites"> })
                }
                className="text-xs text-red-600"
              >
                Revoke
              </button>
            ) : (
              <span className="text-xs text-zinc-400">Owner</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
