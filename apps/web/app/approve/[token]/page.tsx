"use client";

import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { useState } from "react";

export default function ApprovePage() {
  const params = useParams();
  const token = params.token as string;
  const router = useRouter();
  const preview = useQuery(api.approvals.getByToken, { token });
  const approve = useMutation(api.approvals.approveWithToken);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleApprove() {
    setError(null);
    try {
      await approve({ token });
      setDone(true);
      setTimeout(() => router.push("/dashboard/calendar"), 2000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Approval failed");
    }
  }

  if (preview === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-zinc-500">Loading…</p>
      </div>
    );
  }

  if (!preview) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-8">
        <div className="max-w-md rounded-xl border bg-white p-8 text-center">
          <h1 className="text-xl font-bold">Link expired</h1>
          <p className="mt-2 text-sm text-zinc-500">
            This approval link is invalid or has already been used.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-8">
      <div className="max-w-lg w-full rounded-xl border bg-white p-8 shadow-sm">
        <p className="text-sm text-indigo-600 font-medium">{preview.orgName}</p>
        <h1 className="mt-2 text-2xl font-bold">Approve post</h1>
        <p className="mt-4 rounded-lg bg-zinc-50 p-4 text-sm whitespace-pre-wrap">
          {preview.bodyPreview}
        </p>

        {done ? (
          <p className="mt-6 text-center text-green-600 font-medium">
            Approved — redirecting to calendar…
          </p>
        ) : (
          <>
            {error && (
              <p className="mt-4 text-sm text-red-600">{error}</p>
            )}
            <button
              onClick={handleApprove}
              className="mt-6 w-full rounded-lg bg-indigo-600 py-3 text-sm font-semibold text-white"
            >
              Approve post
            </button>
          </>
        )}
      </div>
    </div>
  );
}
