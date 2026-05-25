"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";
import { useOrg } from "@/components/org/org-context";
import { cn } from "@/lib/utils";
import { MessageSquare, Sparkles, CheckCircle2 } from "lucide-react";

export default function InboxPage() {
  const { activeOrgId } = useOrg();
  const [selectedId, setSelectedId] = useState<Id<"inboxThreads"> | null>(null);
  const [reply, setReply] = useState("");
  const [filter, setFilter] = useState<"all" | "open" | "pending" | "resolved">("all");

  const threads = useQuery(
    api.inbox.listThreads,
    activeOrgId
      ? {
          organizationId: activeOrgId,
          status: filter === "all" ? undefined : filter,
        }
      : "skip"
  );

  const messages = useQuery(
    api.inbox.listMessages,
    selectedId ? { threadId: selectedId } : "skip"
  );

  const suggestion = useQuery(
    api.inbox.suggestReplyForThread,
    selectedId ? { threadId: selectedId } : "skip"
  );

  const sendReply = useMutation(api.inbox.reply);
  const resolve = useMutation(api.inbox.resolve);
  const markRead = useMutation(api.inbox.markRead);
  const seedDemo = useMutation(api.seed.phase2Demo);

  const selected = threads?.find((t) => t._id === selectedId);

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !reply.trim()) return;
    await sendReply({ threadId: selectedId, body: reply.trim() });
    setReply("");
  }

  async function selectThread(id: Id<"inboxThreads">) {
    setSelectedId(id);
    await markRead({ threadId: id });
  }

  if (!activeOrgId) {
    return (
      <div className="p-8 text-center text-zinc-500">
        Select or create a workspace first.
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-0px)] flex-col">
      <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-zinc-900">Unified inbox</h1>
          <p className="text-sm text-zinc-500">
            Comments, DMs, and mentions — with AI reply suggestions
          </p>
        </div>
        <button
          onClick={() => seedDemo({ organizationId: activeOrgId })}
          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-50"
        >
          Load demo data
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-80 shrink-0 overflow-y-auto border-r border-zinc-200 bg-white">
          <div className="flex gap-1 border-b border-zinc-100 p-2">
            {(["all", "open", "pending", "resolved"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-md px-2 py-1 text-xs font-medium capitalize",
                  filter === f
                    ? "bg-indigo-100 text-indigo-700"
                    : "text-zinc-500 hover:bg-zinc-100"
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <ul>
            {!threads?.length && (
              <li className="p-6 text-center text-sm text-zinc-500">
                No threads. Load demo data to explore.
              </li>
            )}
            {threads?.map((t: Doc<"inboxThreads">) => (
              <li key={t._id}>
                <button
                  onClick={() => selectThread(t._id)}
                  className={cn(
                    "w-full border-b border-zinc-50 px-4 py-3 text-left hover:bg-zinc-50",
                    selectedId === t._id && "bg-indigo-50"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-zinc-900">
                      {t.participantHandle ?? "Unknown"}
                    </span>
                    {t.unreadCount > 0 && (
                      <span className="rounded-full bg-indigo-600 px-1.5 text-xs text-white">
                        {t.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-zinc-500">
                    {t.subject ?? t.type}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-xs text-zinc-400">{t.platform}</span>
                    {t.sentiment && (
                      <span className="rounded bg-zinc-100 px-1 text-xs capitalize">
                        {t.sentiment}
                      </span>
                    )}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="flex flex-1 flex-col bg-zinc-50">
          {!selectedId ? (
            <div className="flex flex-1 items-center justify-center text-zinc-400">
              <MessageSquare className="mr-2 h-8 w-8" />
              Select a conversation
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-3">
                <div>
                  <h2 className="font-semibold">{selected?.participantHandle}</h2>
                  <p className="text-xs text-zinc-500">{selected?.subject}</p>
                </div>
                <button
                  onClick={() => resolve({ threadId: selectedId })}
                  className="flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Resolve
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-6">
                {messages?.map((m: Doc<"inboxMessages">) => (
                  <div
                    key={m._id}
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-2 text-sm",
                      m.direction === "outbound"
                        ? "ml-auto bg-indigo-600 text-white"
                        : "bg-white text-zinc-900 shadow-sm"
                    )}
                  >
                    {m.body}
                    {m.isAutomated && (
                      <span className="mt-1 block text-xs opacity-70">
                        Automated
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {suggestion && (
                <div className="mx-6 mb-2 rounded-lg border border-indigo-100 bg-indigo-50 p-3">
                  <div className="mb-1 flex items-center gap-1 text-xs font-medium text-indigo-700">
                    <Sparkles className="h-3 w-3" />
                    AI suggestion ({Math.round(suggestion.confidence * 100)}%)
                  </div>
                  <p className="text-sm text-indigo-900">{suggestion.body}</p>
                  <button
                    type="button"
                    onClick={() => setReply(suggestion.body)}
                    className="mt-2 text-xs font-medium text-indigo-600 hover:underline"
                  >
                    Use suggestion
                  </button>
                </div>
              )}

              <form
                onSubmit={handleReply}
                className="border-t border-zinc-200 bg-white p-4"
              >
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Write a reply…"
                  rows={2}
                  className="w-full resize-none rounded-lg border border-zinc-200 p-3 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <div className="mt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={!reply.trim()}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                  >
                    Send reply
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
