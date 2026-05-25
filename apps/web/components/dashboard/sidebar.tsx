"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Building2,
  Calendar,
  Code2,
  CreditCard,
  Inbox,
  Image,
  Bell,
  FileText,
  Megaphone,
  Plug,
  Rocket,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { UserButton } from "@clerk/nextjs";
import { useOrg } from "@/components/org/org-context";

const mainNav = [
  { href: "/dashboard/calendar", label: "Calendar", icon: Calendar },
  { href: "/dashboard/templates", label: "Templates", icon: FileText },
  { href: "/dashboard/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/dashboard/ai-studio", label: "AI Studio", icon: Sparkles },
  { href: "/dashboard/inbox", label: "Inbox", icon: Inbox },
  { href: "/dashboard/crm", label: "CRM", icon: Users },
  { href: "/dashboard/media", label: "Media", icon: Image },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/launch", label: "Launch", icon: Rocket },
  { href: "/dashboard/agency", label: "Agency", icon: Building2 },
] as const;

const settingsNav = [
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
  { href: "/dashboard/settings/billing", label: "Billing", icon: CreditCard },
  { href: "/dashboard/settings/integrations", label: "Integrations", icon: Plug },
  { href: "/dashboard/settings/developer", label: "Developer API", icon: Code2 },
  { href: "/dashboard/settings/sso", label: "SSO", icon: Settings },
] as const;

const allNav = [...mainNav, ...settingsNav];

function getActiveHref(pathname: string) {
  const matches = allNav.filter(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`)
  );
  if (matches.length === 0) return null;
  return matches.reduce((best, item) =>
    item.href.length > best.href.length ? item : best
  ).href;
}

export function Sidebar() {
  const pathname = usePathname();
  const activeHref = getActiveHref(pathname);
  const { organizations, activeOrg, setActiveOrgId } = useOrg();

  return (
    <aside className="flex w-64 flex-col border-r border-zinc-800 bg-zinc-900 text-zinc-100">
      <div className="flex items-center gap-2 border-b border-zinc-800 px-5 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-500 text-xs font-bold">
          SO
        </div>
        <span className="font-semibold">SocialOS</span>
      </div>

      {organizations.length > 0 && (
        <div className="border-b border-zinc-800 px-4 py-3">
          <label className="mb-1 block text-xs text-zinc-500">Workspace</label>
          <select
            className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-2 py-1.5 text-sm text-white"
            value={activeOrg?._id ?? ""}
            onChange={(e) =>
              setActiveOrgId(e.target.value as NonNullable<typeof activeOrg>["_id"])
            }
          >
            {organizations.map((org) => (
              <option key={org._id} value={org._id}>
                {org.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {mainNav.map(({ href, label, icon: Icon }) => (
          <NavLink
            key={href}
            href={href}
            label={label}
            icon={Icon}
            active={activeHref === href}
          />
        ))}

        <div className="pt-4 pb-1">
          <p className="px-3 text-xs font-medium tracking-wide text-zinc-500 uppercase">
            Settings
          </p>
        </div>
        {settingsNav.map(({ href, label, icon: Icon }) => (
          <NavLink
            key={href}
            href={href}
            label={label}
            icon={Icon}
            active={activeHref === href}
            nested
          />
        ))}
      </nav>

      <div className="border-t border-zinc-800 p-4">
        <UserButton afterSignOutUrl="/" />
      </div>
    </aside>
  );
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  nested = false,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
  nested?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        nested && "pl-6",
        active
          ? "bg-indigo-600 text-white"
          : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {label}
    </Link>
  );
}
