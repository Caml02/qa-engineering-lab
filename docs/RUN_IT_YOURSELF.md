# Run it yourself

The **Run it yourself** panel on the Test runs page lets a visitor pick one Lab Shop test and watch GitHub Actions record it. It is the project's only server-side piece and stays on free plans.

## How it works

1. The page asks the function (`runner/api/run.ts`, Vercel project `qa-lab-runner`, Hobby plan) whether it is switched on and how many visitor runs are left this hour.
2. The visitor picks a test from a fixed list of eight and passes a Cloudflare Turnstile check.
3. The function verifies the Turnstile token with Cloudflare (it must come from the lab's own site, with the action `run-test`), refuses while another visitor run is going or when six have started in the last hour, and starts `.github/workflows/visitor-run.yml` with the test id.
4. The workflow accepts only the same eight ids (GitHub rejects anything else), records the test with video and trace, and publishes it to Test Theater, marked "Started by a visitor".
5. The page waits for the recording and links to it. The live log is public on GitHub Actions while it runs.

Nothing a visitor sends becomes a command: the test id is checked against the list three times (page, function, workflow) and mapped to a test title inside the workflow. See [ADR 0006](adr/0006-visitors-run-approved-tests.md).

## Switching it on (maintainer)

Until all three values below are set, the panel says it is not switched on yet and offers the recorded runs and the `pnpm lab:run <id>` command for the picked test instead. Keys never go in the repository, an issue or a chat.

1. **Turnstile (free).** In the Cloudflare dashboard, open Turnstile, add a widget named `QA Engineering Lab`, hostname `qa-engineering-lab.vercel.app`, mode Managed. Copy the site key and the secret key.
2. **GitHub token.** In GitHub, Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token. Repository access: only `Caml02/qa-engineering-lab`. Permissions: Actions, read and write (Metadata read is added by GitHub). Pick an expiration and note it.
3. **Vercel.** In the `qa-lab-runner` project, Settings → Environment Variables, add for Production:
   - `TURNSTILE_SITE_KEY`: the site key (public, shown to the page)
   - `TURNSTILE_SECRET_KEY`: the secret key, marked Sensitive
   - `GITHUB_TOKEN`: the token, marked Sensitive
4. Redeploy `qa-lab-runner` (Deployments → the latest → Redeploy) so the function reads them.

Check: `https://qa-lab-runner.vercel.app/api/run` answers `"configured": true` and the panel shows how many runs are left this hour.

## Limits and costs

- One visitor run at a time, six per hour across all visitors.
- GitHub Actions minutes are free for public repositories; Turnstile and the Vercel Hobby function are free.
- When the GitHub token expires, the function answers that GitHub can't be reached; make a new token and replace `GITHUB_TOKEN`.
- To switch it off, delete `GITHUB_TOKEN` from the Vercel project and redeploy.
