import Link from "next/link";
import { FlaskConical } from "lucide-react";
import { site } from "@/content/site";

export function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2 rounded-md px-1 font-semibold tracking-tight">
      <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-info text-primary-foreground">
        <FlaskConical className="size-4" aria-hidden="true" />
      </span>
      <span>{site.name}</span>
    </Link>
  );
}
