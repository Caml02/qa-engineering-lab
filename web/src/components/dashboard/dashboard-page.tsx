import type { ReactNode } from "react";
import { Topbar } from "./topbar";

type DashboardPageProps = {
  title: ReactNode;
  description: ReactNode;
  children: ReactNode;
};

export function DashboardPage({ title, description, children }: DashboardPageProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <Topbar title={title} />
      <main id="main" className="flex flex-1 flex-col gap-6 px-4 py-6 lg:px-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
        </div>
        {children}
      </main>
    </div>
  );
}
