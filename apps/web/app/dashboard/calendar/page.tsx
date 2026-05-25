"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { api } from "convex/_generated/api";
import type { Doc } from "convex/_generated/dataModel";
import { useOrg } from "@/components/org/org-context";
import { Plus } from "lucide-react";
import Link from "next/link";

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-zinc-200 text-zinc-800",
  in_review: "bg-amber-100 text-amber-800",
  approved: "bg-blue-100 text-blue-800",
  scheduled: "bg-indigo-100 text-indigo-800",
  published: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  idea: "bg-purple-100 text-purple-800",
};

export default function CalendarPage() {
  const { activeOrgId, activeOrg, isLoading: orgLoading } = useOrg();
  const [showComposer, setShowComposer] = useState(false);
  const [body, setBody] = useState("");

  const now = new Date();
  const rangeStart = startOfMonth(now).getTime();
  const rangeEnd = endOfMonth(now).getTime();

  const posts = useQuery(
    api.posts.list,
    activeOrgId ? { organizationId: activeOrgId, limit: 100 } : "skip"
  );

  const scheduledInMonth = useQuery(
    api.posts.listByDateRange,
    activeOrgId
      ? { organizationId: activeOrgId, startAt: rangeStart, endAt: rangeEnd }
      : "skip"
  );

  const socialAccounts = useQuery(
    api.socialAccounts.list,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  const createDraft = useMutation(api.posts.createDraft);
  const submitReview = useMutation(api.posts.submitForReview);
  const requestSlack = useMutation(api.approvals.requestWithSlack);
  const importBulk = useMutation(api.posts.importBulk);
  const approve = useMutation(api.posts.approve);
  const schedulePost = useMutation(api.posts.schedule);
  const publishNow = useMutation(api.posts.publishNow);

  const [schedulePostId, setSchedulePostId] = useState<Doc<"posts">["_id"] | null>(null);
  const [scheduleAt, setScheduleAt] = useState("");
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [bulkCsv, setBulkCsv] = useState("");
  const [showBulk, setShowBulk] = useState(false);

  if (orgLoading) {
    return <PageShell title="Calendar">Loading…</PageShell>;
  }

  if (!activeOrgId) {
    return (
      <PageShell title="Calendar">
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="text-zinc-600">Create a workspace to get started.</p>
          <Link
            href="/onboarding"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
          >
            Create workspace
          </Link>
        </div>
      </PageShell>
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() || !activeOrgId) return;
    await createDraft({
      organizationId: activeOrgId,
      body: body.trim(),
      timezone: activeOrg?.slug ? undefined : undefined,
    });
    setBody("");
    setShowComposer(false);
  }

  return (
    <PageShell
      title="Content calendar"
      subtitle={activeOrg?.name}
      action={
        <button
          onClick={() => setShowComposer(!showComposer)}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          New post
        </button>
      }
    >
      {showComposer && (
        <form
          onSubmit={handleCreate}
          className="mb-6 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm"
        >
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your post…"
            rows={4}
            className="w-full resize-none rounded-lg border border-zinc-200 p-3 text-sm focus:border-indigo-500 focus:outline-none"
            required
          />
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="rounded-lg px-4 py-2 text-sm text-zinc-600 hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
            >
              Save draft
            </button>
          </div>
        </form>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        <a
          href="/dashboard/templates"
          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-50"
        >
          Templates
        </a>
        <button
          type="button"
          onClick={() => setShowBulk(!showBulk)}
          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-50"
        >
          Bulk import
        </button>
      </div>

      {showBulk && (
        <div className="mb-6 rounded-xl border bg-white p-4">
          <p className="text-sm text-zinc-600">
            One post per line. Optional: use tab-separated title.
          </p>
          <textarea
            value={bulkCsv}
            onChange={(e) => setBulkCsv(e.target.value)}
            rows={5}
            className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
            placeholder={"Summer sale post\nProduct launch announcement"}
          />
          <button
            type="button"
            onClick={async () => {
              const rows = bulkCsv
                .split("\n")
                .filter(Boolean)
                .map((line) => {
                  const [title, ...rest] = line.split("\t");
                  if (rest.length) {
                    return { title: title.trim(), body: rest.join("\t").trim() };
                  }
                  return { body: line.trim() };
                });
              const r = await importBulk({
                organizationId: activeOrgId!,
                rows,
              });
              alert(`Created ${r.created} drafts`);
              setBulkCsv("");
              setShowBulk(false);
            }}
            className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
          >
            Import drafts
          </button>
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total posts" value={posts?.length ?? 0} />
        <StatCard label="Scheduled this month" value={scheduledInMonth?.length ?? 0} />
        <StatCard
          label="Drafts"
          value={
            posts?.filter((p: Doc<"posts">) => p.status === "draft").length ??
            0
          }
        />
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-100 px-5 py-4">
          <h2 className="font-semibold text-zinc-900">All posts</h2>
        </div>
        <ul className="divide-y divide-zinc-100">
          {!posts?.length && (
            <li className="px-5 py-8 text-center text-sm text-zinc-500">
              No posts yet. Create your first draft above.
            </li>
          )}
          {posts?.map((post: Doc<"posts">) => (
            <li
              key={post._id}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-zinc-900">
                  {post.content.body}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {post.scheduledAt
                    ? `Scheduled ${format(post.scheduledAt, "MMM d, yyyy h:mm a")}`
                    : `Updated ${format(post.updatedAt, "MMM d, yyyy")}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[post.status] ?? "bg-zinc-100"}`}
                >
                  {post.status.replace("_", " ")}
                </span>
                {post.status === "draft" && (
                  <>
                    <button
                      onClick={() => submitReview({ postId: post._id })}
                      className="rounded-lg border border-zinc-200 px-3 py-1 text-xs font-medium hover:bg-zinc-50"
                    >
                      Submit review
                    </button>
                    <button
                      onClick={() => requestSlack({ postId: post._id })}
                      className="rounded-lg border border-violet-200 px-3 py-1 text-xs font-medium text-violet-700 hover:bg-violet-50"
                    >
                      Slack approve
                    </button>
                  </>
                )}
                {post.status === "in_review" && (
                  <button
                    onClick={() => approve({ postId: post._id })}
                    className="rounded-lg bg-green-600 px-3 py-1 text-xs font-medium text-white"
                  >
                    Approve
                  </button>
                )}
                {(post.status === "approved" || post.status === "draft") && (
                  <button
                    onClick={() => {
                      setSchedulePostId(post._id);
                      setSelectedAccounts(
                        socialAccounts
                          ?.filter((a) => a.status === "active")
                          .map((a) => a._id) ?? []
                      );
                    }}
                    className="rounded-lg border border-indigo-200 px-3 py-1 text-xs font-medium text-indigo-700"
                  >
                    Schedule
                  </button>
                )}
                {post.status === "approved" && (
                  <button
                    onClick={async () => {
                      const ids =
                        socialAccounts
                          ?.filter((a) => a.status === "active")
                          .map((a) => a._id) ?? [];
                      if (!ids.length) {
                        alert("Connect a social account in Integrations first.");
                        return;
                      }
                      await publishNow({ postId: post._id, socialAccountIds: ids });
                    }}
                    className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-medium text-white"
                  >
                    Publish now
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {schedulePostId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold">Schedule post</h3>
            <p className="mt-1 text-sm text-zinc-500">
              Pick time and accounts. Publishing uses Convex scheduler.
            </p>
            <input
              type="datetime-local"
              value={scheduleAt}
              onChange={(e) => setScheduleAt(e.target.value)}
              className="mt-4 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
            />
            <div className="mt-4">
              <p className="text-sm font-medium">Accounts</p>
              <div className="mt-2 max-h-32 space-y-1 overflow-y-auto">
                {socialAccounts
                  ?.filter((a) => a.status === "active")
                  .map((a) => (
                    <label key={a._id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedAccounts.includes(a._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedAccounts([...selectedAccounts, a._id]);
                          } else {
                            setSelectedAccounts(
                              selectedAccounts.filter((id) => id !== a._id)
                            );
                          }
                        }}
                      />
                      {a.displayName} ({a.platform})
                    </label>
                  ))}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setSchedulePostId(null)}
                className="rounded-lg px-4 py-2 text-sm text-zinc-600"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (!scheduleAt || selectedAccounts.length === 0) return;
                  await schedulePost({
                    postId: schedulePostId,
                    scheduledAt: new Date(scheduleAt).getTime(),
                    socialAccountIds: selectedAccounts as Doc<"socialAccounts">["_id"][],
                  });
                  setSchedulePostId(null);
                  setScheduleAt("");
                }}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
              >
                Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}

function PageShell({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="p-8">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">{title}</h1>
          {subtitle && (
            <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-zinc-900">{value}</p>
    </div>
  );
}
