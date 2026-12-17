# 0005. MDX first, Sanity later and only for editorial content

- Status: Superseded in part by [0010](0010-sanity-for-editorial-content-now.md), whose content decision was then reversed by [0011](0011-content-as-code.md): content lives in the repository and Sanity is not planned
- Date: 2026-12-16

## Context

The project needs guides and case studies. A CMS adds accounts, tokens and limits before there is much content.

## Decision

Write content in MDX inside the repository first. Add Sanity in phase 10 for editorial content only. Test results never live in a CMS. Sanity tokens stay in environment variables and are never exposed to the browser.

## Consequences

Content changes go through pull requests until phase 10, which keeps review and history in one place.
