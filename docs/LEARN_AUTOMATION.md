# Learn test automation with this lab

A short guide to reading a Playwright test while it runs, and to practicing for the ISTQB Foundation Level exam. The Spanish version is in [docs/es/APRENDER_AUTOMATIZACION.md](es/APRENDER_AUTOMATIZACION.md).

## 1. Read a test before you run it

The site's **How a test works** page (`/dashboard/how-it-works/`) walks through the sign-in test one line at a time, next to what each line does on screen. A unit test checks that every line shown there is still in the real files, so the page cannot drift from the test.

Open the test itself side by side:

- `tests/e2e/specs/shop.spec.ts`, the `Lab Shop sign-in` block: what the test does and checks.
- `tests/e2e/pages/shop.ts`, `SignInPage`: the page object, where the page's fields and actions live.

## 2. Watch it run, then step through it

```bash
pnpm install
pnpm lab:run sign-in           # runs it in a visible browser, slowed down
pnpm lab:run sign-in --debug   # opens the Playwright Inspector, paused on the first line
```

In the Inspector, **Step over** runs one action at a time. Before each action the browser highlights the element the locator found, so you see `getByRole("link", { name: "Sign in" })` turn into a click on that exact link.

## 3. Read the trace

Every run keeps a trace in `tests/e2e/theater-results/artifacts`. Open it with:

```bash
pnpm --filter e2e exec playwright show-trace <path to trace.zip>
```

The trace shows a timeline of actions, the page before and after each one, the network requests and the console. It is the first place to look when a test fails.

## 4. Break it on purpose

Failures teach more than passes. Try one change at a time, run the test and read what Playwright reports, then undo the change with `git checkout -- tests/e2e`.

1. Change the expected heading from `"Sign in"` to `"Sign up"`. The assertion waits about 5 seconds, then fails with the text it found instead.
2. Change `toHaveURL(/\/demo\/$/)` to expect `/demo/cart/`. The failure shows the address the page really had.
3. Run `pnpm lab:run lockout` and compare its steps with the sign-in test: the same page object, a different story.

## 5. Record your own steps

With the site served locally (`pnpm --filter e2e exec node serve.mjs ../../web/out`, after `pnpm --filter web build`), Playwright can write code from your clicks:

```bash
pnpm --filter e2e exec playwright codegen http://localhost:4173/demo/
```

Compare what it writes with the lab's tests: codegen gives a starting point, and the lab's tests add page objects, clear steps and checks after every action.

## 6. Practice for the ISTQB Foundation Level

The **QA practice** page (`/dashboard/practice/`) has multiple-choice questions on the six chapters of the Certified Tester Foundation Level syllabus, each answer explained. They were written for this lab and are not official exam questions.

A routine that works:

1. Pick one chapter a day and answer its questions.
2. Read every explanation, also when you got it right.
3. For each miss, find the topic in the official syllabus and read that section.
4. To practise finding elements, use **Locator practice** (`/dashboard/locators/`): type a CSS selector, an XPath expression or a Playwright locator and watch what it matches, then solve the challenges.
5. Once a week, take the **QA level check** (`/dashboard/exam/`): 20 questions in the real exam's mix of chapters, graded with the same 65% pass mark, with a score per chapter and links to practise the weak ones. Turn on the 30-minute timer to get used to the pace. The last 10 results stay in your browser so you can see your progress.
6. When every chapter feels solid, take the official sample exams with a timer. The syllabus and the sample exams are free on istqb.org; check there for the current version and exam format.

Many questions use this lab as the example (the sign-in lock is a state transition, the quantity field has boundaries), so the site doubles as study material.
