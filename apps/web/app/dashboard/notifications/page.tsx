"use client";

import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { useOrg } from "@/components/org/org-context";
import type { Id } from "convex/_generated/dataModel";

export default function NotificationsPage() {
  const { activeOrgId } = useOrg();
  const notifications = useQuery(
    api.notifications.list,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );
  const unread = useQuery(
    api.notifications.unreadCount,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );
  const markRead = useMutation(api.notifications.markRead);
  const markAllRead = useMutation(api.notifications.markAllRead);

  if (!activeOrgId) {
    return <div className="p-8">Select a workspace.</div>;
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="mt-1 text-sm text-zinc-500">
            {unread ?? 0} unread
          </p>
        </div>
        {(unread ?? 0) > 0 && (
          <button
            onClick={() => markAllRead({ organizationId: activeOrgId })}
            className="rounded-lg border px-3 py-1.5 text-sm hover:bg-zinc-50"
          >
            Mark all read
          </button>
        )}
      </div>

      <ul className="mt-8 space-y-2">
        {notifications?.length === 0 && (
          <li className="rounded-xl border border-dashed border-zinc-200 p-8 text-center text-sm text-zinc-500">
            No notifications yet.
          </li>
        )}
        {notifications?.map((n) => (
          <li
            key={n._id}
            className={`rounded-xl border px-4 py-3 ${
              n.read ? "bg-white border-zinc-200" : "bg-indigo-50 border-indigo-100"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-sm">{n.title}</p>
                <p className="mt-0.5 text-sm text-zinc-600">{n.body}</p>
                <p className="mt-1 text-xs text-zinc-400">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {n.link && (
                  <Link
                    href={n.link}
                    className="text-xs text-indigo-600 hover:underline"
                  >
                    View
                  </Link>
                )}
                {!n.read && (
                  <button
                    onClick={() =>
                      markRead({ notificationId: n._id as Id<"notifications"> })
                    }
                    className="text-xs text-zinc-500 hover:text-zinc-800"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
