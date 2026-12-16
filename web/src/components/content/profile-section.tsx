import { Badge } from "@/components/ui/badge";
import { L } from "@/components/site/l";
import type { Profile } from "@/sanity/schemas";
import { LocalizedText } from "./localized";

/** Who runs the lab, edited in the Studio. Only shown once a profile is published. */
export function ProfileSection({ profile }: { profile: Profile }) {
  return (
    <section aria-labelledby="profile-heading" className="mx-auto max-w-3xl px-6 pb-20">
      <p className="text-sm font-medium text-brand">
        <L en="Who runs the lab" es="Quién hace el laboratorio" />
      </p>
      <h2 id="profile-heading" className="mt-2 text-2xl font-semibold tracking-tight">
        {profile.name}
      </h2>
      <p className="mt-1 text-muted-foreground">
        <LocalizedText value={profile.role} />
      </p>
      <p className="mt-4 leading-7">
        <LocalizedText value={profile.bio} />
      </p>
      {profile.skills.length ? (
        <>
          <h3 id="profile-skills" className="sr-only">
            <L en="Skills" es="Habilidades" />
          </h3>
          <ul className="mt-4 flex flex-wrap gap-2" aria-labelledby="profile-skills">
            {profile.skills.map((skill) => (
              <li key={skill}>
                <Badge variant="outline">{skill}</Badge>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {profile.links.length ? (
        <ul className="mt-4 flex flex-wrap gap-4 text-sm">
          {profile.links.map((link) => (
            <li key={link.url}>
              <a href={link.url} className="underline underline-offset-4 hover:text-foreground" rel="me noopener">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
