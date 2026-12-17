import type { RichText } from "./schemas";

/**
 * Turns the small Markdown subset used in case studies into the rich-text blocks the site renders:
 * ## and ### headings, paragraphs, "- " and "1. " lists, "> " quotes, fenced code, and inline
 * `code`, **bold** and [links](https://…). Anything else is kept as plain text, never as HTML.
 */
export function markdownToRichText(source: string): RichText {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: RichText = [];
  let paragraph: string[] = [];
  let key = 0;
  const nextKey = () => `k${(key++).toString(36)}`;

  const flush = () => {
    if (paragraph.length) blocks.push(textBlock(paragraph.join(" "), "normal", nextKey));
    paragraph = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = /^```(\S*)\s*$/.exec(line);
    if (fence) {
      flush();
      const code: string[] = [];
      for (i++; i < lines.length && !/^```\s*$/.test(lines[i]); i++) code.push(lines[i]);
      blocks.push({ _type: "codeBlock", _key: nextKey(), language: fence[1] || null, code: code.join("\n") });
      continue;
    }
    const heading = /^(#{2,3})\s+(.+)$/.exec(line);
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    const numbered = /^\d+\.\s+(.+)$/.exec(line);
    const quote = /^>\s?(.*)$/.exec(line);
    if (heading) {
      flush();
      blocks.push(textBlock(heading[2], heading[1].length === 2 ? "h2" : "h3", nextKey));
    } else if (bullet || numbered) {
      flush();
      const item = textBlock((bullet ?? numbered)![1], "normal", nextKey);
      blocks.push({ ...item, listItem: bullet ? "bullet" : "number", level: 1 });
    } else if (quote) {
      flush();
      blocks.push(textBlock(quote[1], "blockquote", nextKey));
    } else if (!line.trim() || /^#\s/.test(line)) {
      flush();
    } else {
      paragraph.push(line.trim());
    }
  }
  flush();
  return blocks;
}

type TextBlock = Extract<RichText[number], { _type: "block" }>;

function textBlock(text: string, style: string, nextKey: () => string): TextBlock {
  const blockKey = nextKey();
  const children: TextBlock["children"] = [];
  const markDefs: NonNullable<TextBlock["markDefs"]> = [];
  const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(((?:https:|mailto:|\/)[^)\s]*)\)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) children.push(span(text.slice(last, match.index), []));
    if (match[1] !== undefined) children.push(span(match[1], ["code"]));
    else if (match[2] !== undefined) children.push(span(match[2], ["strong"]));
    else {
      const linkKey = `${blockKey}l${markDefs.length}`;
      markDefs.push({ _type: "link", _key: linkKey, href: match[4] });
      children.push(span(match[3], [linkKey]));
    }
    last = match.index + match[0].length;
  }
  if (last < text.length || !children.length) children.push(span(text.slice(last), []));
  return { _type: "block", _key: blockKey, style, children, markDefs };
}

function span(text: string, marks: string[]) {
  return { _type: "span" as const, text, marks };
}
