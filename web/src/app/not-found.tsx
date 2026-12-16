import Link from "next/link";
import { Button } from "@/components/ui/button";
import { L } from "@/components/site/l";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-sm font-medium text-brand">404</p>
        <h1 className="text-3xl font-semibold tracking-tight"><L en="This page does not exist" es="Esta página no existe" /></h1>
        <p className="text-muted-foreground"><L en="The link may be old, or the section has not been built yet." es="El enlace puede ser viejo, o la sección todavía no existe." /></p>
        <Button asChild>
          <Link href="/dashboard/"><L en="Go to the dashboard" es="Ir al dashboard" /></Link>
        </Button>
      </div>
    </main>
  );
}
