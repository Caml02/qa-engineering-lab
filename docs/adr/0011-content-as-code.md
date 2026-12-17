# 0011. Content as code: case studies live in the repository

- Status: Accepted
- Date: 2026-12-17
- Supersedes [0010](0010-sanity-for-editorial-content-now.md). Restores the content decision in [0005](0005-mdx-before-sanity.md) and drops its plan to add Sanity later.

## Context

0010 moved the profile, case studies and blog into Sanity. In practice the maintainer prefers to keep everything as code: a CMS adds an account, a public dataset, a webhook and a deploy hook for a handful of documents, and content outside the repository is not reviewed in pull requests or covered by CI like the rest of the lab. The landing page should also present the work itself, with case studies as one of its sections, instead of separate Case studies and Blog pages in the top bar.

## Decision

- Each case study is a folder in `web/src/content/case-studies/<slug>/` with `meta.json` (title, summary, date, tools, links, order) and `en.md` and `es.md` for the body. Both languages are required.
- `web/src/lib/content` reads them at build time. `meta.json` is checked with zod and the Markdown is turned into the same rich-text blocks the site already renders. Only a small subset is supported (headings, paragraphs, lists, quotes, code, inline code, bold and https links); anything else stays plain text and HTML is never rendered. A broken file stops the build and names the field.
- The landing page shows the case studies as a section, and each one opens at `/work/<slug>/`. There is no list page and no blog until there is something to put on it.
- `studio/`, `@sanity/client` and the Studio build in CI are removed. The Sanity project and the `SANITY_*` variables in Vercel are left alone; nothing reads them any more, and the maintainer can delete them whenever he likes.

## Consequences

- A new case study or a fix is a pull request, checked by the same CI as the code.
- Editing needs a text editor and git, not a browser. That fits a portfolio maintained by one person.
- Test results still never live in a CMS or in content files.
