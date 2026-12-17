import { describe, expect, it } from "vitest";
import { parsePlaywright } from "@/lib/locators";
import { challenges } from "./challenges";
import { locatorReview, locatorReviewBlocks } from "./review";
import { sandboxHtml } from "./sandbox";
import { sourceLines } from "./source";

describe("Locator practice", () => {
  it("reads the Playwright locators the challenges use", () => {
    expect(parsePlaywright("await page.getByRole('button', { name: 'Cancel', exact: true }).click();")).toEqual({
      calls: [{ name: "getByRole", args: ["button", { name: "Cancel", exact: true }] }],
      action: { name: "click", args: [] },
    });
    const chained = parsePlaywright(`getByTestId("order-row").filter({ hasText: /a-1002/i }).nth(-1).fill('x')`);
    expect(chained.calls.map((c) => c.name)).toEqual(["getByTestId", "filter", "nth"]);
    expect((chained.calls[1].args[0] as { hasText: RegExp }).hasText).toEqual(/a-1002/i);
    expect(chained.calls[2].args).toEqual([-1]);
    expect(chained.action).toEqual({ name: "fill", args: ["x"] });
    for (const c of challenges.filter((c) => c.mode === "playwright")) expect(() => parsePlaywright(c.answer), c.id).not.toThrow();
  });

  it("explains what it cannot read", () => {
    expect(() => parsePlaywright("")).toThrow(/Write a locator/);
    expect(() => parsePlaywright("page.getByRole('button'")).toThrow(/closing \)/);
    expect(() => parsePlaywright("page.waitForTimeout(1000)")).toThrow(/not part of this practice/);
    expect(() => parsePlaywright("page.getByRole('button').click().first()")).toThrow(/must come last/);
    expect(() => parsePlaywright("page.getByText('unclosed)")).toThrow(/closing quote/);
  });

  it("numbers the sandbox's elements in document order, one per opening tag", () => {
    const lines = sourceLines(sandboxHtml);
    const opening = (sandboxHtml.match(/<[a-z][a-z0-9]*/gi) ?? []).length;
    const numbered = lines.filter((l) => l.element !== null).map((l) => l.element);
    expect(numbered).toEqual(Array.from({ length: opening }, (_, i) => i));
    expect(lines.at(-1)).toEqual({ depth: 0, text: "</section>", element: null });
  });

  it("has unique challenges and a sound review in three blocks of ten", () => {
    expect(new Set(challenges.map((c) => c.id)).size).toBe(challenges.length);
    expect(locatorReviewBlocks.map((b) => b.questions.length)).toEqual([10, 10, 10]);
    expect(new Set(locatorReview.map((q) => q.id)).size).toBe(30);
    for (const q of locatorReview) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options.map((o) => o.en)).size, q.id).toBe(4);
      expect(new Set(q.options.map((o) => o.es)).size, q.id).toBe(4);
      expect(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, q.id).toBe(true);
      for (const text of [q.prompt, q.explanation, ...q.options]) expect(text.en && text.es, q.id).toBeTruthy();
    }
    // The right answer is not always in the same place.
    for (const block of locatorReviewBlocks) expect(new Set(block.questions.map((q) => q.answer)).size, block.id).toBeGreaterThan(2);
  });
});
