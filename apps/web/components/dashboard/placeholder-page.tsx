import { LucideIcon } from "lucide-react";

export function PlaceholderPage({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="p-8">
      <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">
        <Icon className="mx-auto h-12 w-12 text-indigo-400" />
        <h1 className="mt-4 text-2xl font-bold text-zinc-900">{title}</h1>
        <p className="mt-2 text-sm text-zinc-600">{description}</p>
        <p className="mt-4 rounded-lg bg-indigo-50 px-4 py-2 text-xs text-indigo-700">
          Coming in Phase 2 — see docs/SocialOS/14-implementation-roadmap.md
        </p>
      </div>
    </div>
  );
}
