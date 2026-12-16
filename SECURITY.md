# Security policy

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

Report it privately through GitHub: open the repository's **Security** tab and choose **Report a vulnerability**. You will get an answer as soon as possible, usually within a week.

Include what you found, how to reproduce it and the impact you expect.

## Scope

In scope: the code in this repository, its GitHub Actions workflows and the published dashboard.

Out of scope: third-party services the monitors read from. Please report issues with those services to their owners.

## What this project does to stay safe

- No secrets in the repository; secrets live in GitHub Actions secrets or environment variables.
- Workflows use the least privileges they need, set timeouts and cancel stale runs.
- Dependabot keeps dependencies and actions current.
- Visitors can never run arbitrary code: only tests from an approved catalog ([ADR 0006](docs/adr/0006-visitors-run-approved-tests.md)).
- Security testing targets this project's own app only.
