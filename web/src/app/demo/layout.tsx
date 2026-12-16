import type { Metadata } from "next";
import { ShopHeader } from "@/components/demo/shop-header";

export const metadata: Metadata = {
  title: { default: "Lab Shop", template: "%s · Lab Shop" },
  description: "A demo store that exists so the end-to-end suite has something real to test.",
};

export default function DemoLayout({ children }: LayoutProps<"/demo">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <ShopHeader />
      <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8">
        {children}
      </main>
    </div>
  );
}
