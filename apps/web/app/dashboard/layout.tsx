import { OrgProvider } from "@/components/org/org-context";
import { WhiteLabelProvider } from "@/components/org/white-label-provider";
import { Sidebar } from "@/components/dashboard/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <OrgProvider>
      <WhiteLabelProvider>
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 overflow-auto bg-zinc-50">{children}</main>
        </div>
      </WhiteLabelProvider>
    </OrgProvider>
  );
}
