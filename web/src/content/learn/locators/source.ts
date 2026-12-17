/** One line of the sandbox's source as shown on the page, and the element it opens, if any. */
export type SourceLine = { depth: number; text: string; element: number | null };

const voidTags = new Set(["input", "br", "img", "hr", "meta", "link"]);

/**
 * Pretty-prints the sandbox HTML one element per line. Elements are numbered in the order their
 * opening tags appear, which is the order querySelectorAll("*") returns them in the parsed body.
 */
export function sourceLines(html: string): SourceLine[] {
  const tokens: ({ kind: "open" | "close"; tag: string; raw: string } | { kind: "text"; raw: string })[] = [];
  const re = /<(\/?)([a-z0-9]+)([^>]*)>|([^<]+)/gi;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    if (m[4] !== undefined) {
      if (m[4].trim()) tokens.push({ kind: "text", raw: m[4].replace(/\s+/g, " ").trim() });
    } else tokens.push({ kind: m[1] ? "close" : "open", tag: m[2].toLowerCase(), raw: m[0] });
  }
  const lines: SourceLine[] = [];
  let depth = 0;
  let element = 0;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.kind === "text") {
      lines.push({ depth, text: t.raw, element: null });
    } else if (t.kind === "close") {
      depth--;
      lines.push({ depth, text: t.raw, element: null });
    } else if (voidTags.has(t.tag)) {
      lines.push({ depth, text: t.raw, element: element++ });
    } else {
      const next = tokens[i + 1];
      const after = tokens[i + 2];
      if (next?.kind === "close" && next.tag === t.tag) {
        lines.push({ depth, text: t.raw + next.raw, element: element++ });
        i += 1;
      } else if (next?.kind === "text" && after?.kind === "close" && after.tag === t.tag) {
        lines.push({ depth, text: t.raw + next.raw + after.raw, element: element++ });
        i += 2;
      } else {
        lines.push({ depth, text: t.raw, element: element++ });
        depth++;
      }
    }
  }
  return lines;
}
