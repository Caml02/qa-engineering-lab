# Sanity (editable content)

The profile on the landing page, case studies (`/work/`) and blog posts (`/blog/`) are edited in Sanity Studio. See [ADR 0010](adr/0010-sanity-for-editorial-content-now.md) for why it is built this way.

- Project: PortfolioProject, ID `yyozgzxl`, dataset `production`.
- Studio: `studio/`, standalone. Content model in `studio/schemaTypes/`.
- Site: `web/src/sanity/` (queries, zod contract, loader). Content is read at build time.

## Content model

| Type | What it is | Where it shows |
| --- | --- | --- |
| `profile` (one document) | Name, role, bio, skills, links | Landing page, under the pillars |
| `caseStudy` | Title, slug, summary, rich text body, tools, repository and live links, date | `/work/` and `/work/<slug>/` |
| `post` | Title, slug, excerpt, rich text body, tags, date | `/blog/` and `/blog/<slug>/` |

Every visitor-facing text has an English field (required) and a Spanish field (optional; the site shows English when it is empty).

## Run the Studio

Requires Node.js 22.21 or newer.

```bash
pnpm --filter studio dev            # http://localhost:3333, sign in with your Sanity account
pnpm --filter studio schema:deploy  # after changing studio/schemaTypes
pnpm --filter studio deploy         # host the Studio on <name>.sanity.studio (free)
```

## One-time setup (maintainer)

1. **Dataset visibility.** The site reads without a token, so `production` must be public: `npx sanity@latest datasets visibility get production` from `studio/`. Make it public only if every published document is meant for the site.
2. **CORS.** In sanity.io/manage, project `yyozgzxl`, API, CORS origins: `http://localhost:3333` (with credentials) for local Studio work. A deployed Studio on sanity.studio needs no entry.
3. **Vercel variables.** `SANITY_PROJECT_ID=yyozgzxl` and `SANITY_DATASET=production` for Production and Preview. No token.
4. **Rebuild on publish.** In Vercel, project settings, Git, Deploy Hooks: create a hook for `main`. In sanity.io/manage, API, Webhooks: add a webhook with that URL, trigger on create, update and delete, filter `_type in ["profile", "caseStudy", "post"]`. Keep the hook URL private: anyone with it can start a build.

Never put a Sanity token in a `NEXT_PUBLIC_*` or `SANITY_STUDIO_*` variable, in Studio config, or in a document.
