"use client";

import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { useOrg } from "@/components/org/org-context";
import { BarChart3, Eye, Heart, MessageCircle, Clock } from "lucide-react";

type DailyMetric = {
  date: string;
  impressions: number;
  engagements: number;
  postsPublished: number;
};

export default function AnalyticsPage() {
  const { activeOrgId } = useOrg();
  const data = useQuery(
    api.analytics.overview,
    activeOrgId ? { organizationId: activeOrgId, days: 14 } : "skip"
  );

  if (!activeOrgId) {
    return <div className="p-8 text-zinc-500">No workspace selected.</div>;
  }

  const maxImpressions = Math.max(
    ...(data?.daily.map((d: DailyMetric) => d.impressions) ?? [1]),
    1
  );

  return (
    <div className="p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Analytics</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Performance overview — updates daily via rollup cron
          </p>
        </div>
        <a
          href="/dashboard/analytics/reports"
          className="shrink-0 rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50"
        >
          Scheduled reports
        </a>
      </div>

      {!data ? (
        <p className="mt-8 text-zinc-500">Loading…</p>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi
              icon={Eye}
              label="Impressions"
              value={data.totals.impressions.toLocaleString()}
            />
            <Kpi
              icon={Heart}
              label="Engagements"
              value={data.totals.engagements.toLocaleString()}
            />
            <Kpi
              icon={BarChart3}
              label="Engagement rate"
              value={`${data.engagementRate}%`}
            />
            <Kpi
              icon={Clock}
              label="Avg response"
              value={
                data.avgResponseMinutes != null
                  ? `${data.avgResponseMinutes}m`
                  : "—"
              }
            />
          </div>

          <div className="mt-8 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-zinc-900">Impressions (14 days)</h2>
            <div className="mt-6 flex h-40 items-end gap-2">
              {data.daily.length === 0 && (
                <p className="text-sm text-zinc-500">
                  No data yet — publish posts or load inbox demo, then wait for rollup.
                </p>
              )}
              {data.daily.map((day: DailyMetric) => (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t bg-indigo-500 transition-all"
                    style={{
                      height: `${(day.impressions / maxImpressions) * 100}%`,
                      minHeight: day.impressions > 0 ? 4 : 0,
                    }}
                  />
                  <span className="text-[10px] text-zinc-400">
                    {day.date.slice(5)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-sm text-zinc-500">
                <MessageCircle className="h-4 w-4" />
                Inbox volume
              </div>
              <p className="mt-2 text-2xl font-bold">
                {data.totals.inboxReceived} received / {data.totals.inboxReplied}{" "}
                replied
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-zinc-500">Published posts</p>
              <p className="mt-2 text-2xl font-bold">{data.publishedPostsCount}</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <Icon className="h-5 w-5 text-indigo-500" />
      <p className="mt-2 text-sm text-zinc-500">{label}</p>
      <p className="text-2xl font-bold text-zinc-900">{value}</p>
    </div>
  );
}
