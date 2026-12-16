import { AppSidebar } from "@/components/dashboard/app-sidebar";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex min-h-dvh">
      <AppSidebar />
      {children}
    </div>
  );
}
