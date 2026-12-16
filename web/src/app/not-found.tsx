import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-sm font-medium text-brand">404</p>
        <h1 className="text-3xl font-semibold tracking-tight">This page does not exist</h1>
        <p className="text-muted-foreground">The link may be old, or the section has not been built yet.</p>
        <Button asChild>
          <Link href="/dashboard/">Go to the dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
