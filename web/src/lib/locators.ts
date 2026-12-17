/**
 * A small, browser-only model of the locators a test uses, for the locator practice page: CSS and
 * XPath through the browser's own engines, and a subset of Playwright's locator API (getByRole,
 * getByLabel, getByTestId, getByText, getByPlaceholder, locator, filter, first, last, nth) with
 * simplified role and accessible-name rules. It explains what Playwright would do; it is not
 * Playwright.
 */

export type Arg = string | number | boolean | RegExp | { [key: string]: Arg };
export type Call = { name: string; args: Arg[] };
export type Parsed = { calls: Call[]; action: Call | null };

const queries = new Set(["getByRole", "getByLabel", "getByTestId", "getByText", "getByPlaceholder", "locator", "filter", "first", "last", "nth"]);
const actions = new Set(["click", "fill", "hover", "count"]);

export class LocatorSyntaxError extends Error {}

/** Parses `page.getByRole('button', { name: 'Save' }).click()` and the like into calls. */
export function parsePlaywright(source: string): Parsed {
  let i = 0;
  const s = source.trim().replace(/;\s*$/, "");
  const fail = (message: string): never => {
    throw new LocatorSyntaxError(message);
  };
  const space = () => {
    while (i < s.length && /\s/.test(s[i])) i++;
  };
  const word = () => {
    const match = /^[A-Za-z_$][\w$]*/.exec(s.slice(i));
    if (!match) fail(`Expected a name at position ${i + 1}`);
    i += match![0].length;
    return match![0];
  };
  const string = (): string => {
    const quote = s[i++];
    let out = "";
    while (i < s.length && s[i] !== quote) {
      if (s[i] === "\\" && i + 1 < s.length) i++;
      out += s[i++];
    }
    if (s[i] !== quote) fail("A string is missing its closing quote");
    i++;
    return out;
  };
  const regex = (): RegExp => {
    i++;
    let body = "";
    let inClass = false;
    while (i < s.length && (s[i] !== "/" || inClass)) {
      if (s[i] === "\\" && i + 1 < s.length) body += s[i++];
      else if (s[i] === "[") inClass = true;
      else if (s[i] === "]") inClass = false;
      body += s[i++];
    }
    if (s[i] !== "/") fail("A regular expression is missing its closing /");
    i++;
    const flags = /^[dgimsuvy]*/.exec(s.slice(i))![0];
    i += flags.length;
    try {
      return new RegExp(body, flags);
    } catch {
      return fail("That regular expression is not valid");
    }
  };
  const value = (): Arg => {
    space();
    const c = s[i];
    if (c === "'" || c === '"' || c === "`") return string();
    if (c === "/") return regex();
    if (c === "{") return object();
    const number = /^-?\d+/.exec(s.slice(i));
    if (number) {
      i += number[0].length;
      return Number(number[0]);
    }
    const name = word();
    if (name === "true") return true;
    if (name === "false") return false;
    return fail(`Unexpected ${name}: only strings, numbers, true, false, /regex/ and { } are understood here`);
  };
  const object = (): { [key: string]: Arg } => {
    i++;
    const out: { [key: string]: Arg } = {};
    for (;;) {
      space();
      if (s[i] === "}") {
        i++;
        return out;
      }
      const key = s[i] === "'" || s[i] === '"' ? string() : word();
      space();
      if (s[i++] !== ":") fail(`Expected : after ${key}`);
      out[key] = value();
      space();
      if (s[i] === ",") i++;
      else if (s[i] !== "}") fail("Expected , or } in an object");
    }
  };

  space();
  if (s.startsWith("await")) {
    i += 5;
    space();
  }
  if (s.startsWith("page", i)) {
    i += 4;
    space();
    if (s[i] !== ".") fail("Expected . after page");
  } else if (s[i] !== ".") {
    // Allow starting straight with getByRole(...).
    if (s[i] === undefined) fail("Write a locator, for example page.getByRole('button')");
  }
  const calls: Call[] = [];
  let action: Call | null = null;
  let first = true;
  while (i < s.length) {
    space();
    if (i >= s.length) break;
    if (s[i] === ".") i++;
    else if (!first) fail(`Expected . at position ${i + 1}`);
    first = false;
    space();
    const name = word();
    space();
    if (s[i++] !== "(") fail(`Expected ( after ${name}`);
    const args: Arg[] = [];
    space();
    while (s[i] !== ")") {
      if (i >= s.length) fail(`${name}( is missing its closing )`);
      args.push(value());
      space();
      if (i >= s.length) fail(`${name}( is missing its closing )`);
      if (s[i] === ",") i++;
      else if (s[i] !== ")") fail(`Expected , or ) in ${name}(…)`);
      space();
    }
    i++;
    if (action) fail(`${action.name}() must come last`);
    if (actions.has(name)) action = { name, args };
    else if (queries.has(name)) calls.push({ name, args });
    else fail(`${name}() is not part of this practice. Try getByRole, getByLabel, getByTestId, getByText, getByPlaceholder, locator, filter, first, last, nth, click, fill, hover or count.`);
  }
  if (calls.length === 0) fail("Write at least one locator, for example page.getByRole('button')");
  return { calls, action };
}

/* ---------- Evaluating against a document (browser only) ---------- */

export type Mode = "css" | "xpath" | "playwright";
export type Outcome =
  | { ok: true; elements: Element[]; note: string | null; strict: string | null }
  | { ok: false; error: string };

const normalize = (text: string) => text.replace(/\s+/g, " ").trim();

/** Text as a reader sees it: child elements' text separated by spaces. */
export function visibleText(element: Element): string {
  const parts: string[] = [];
  element.childNodes.forEach((node) => {
    if (node.nodeType === 3) parts.push(node.textContent ?? "");
    else if (node.nodeType === 1) parts.push(` ${visibleText(node as Element)} `);
  });
  return normalize(parts.join(""));
}

function textMatches(actual: string, expected: Arg, exact: boolean) {
  const text = normalize(actual);
  if (expected instanceof RegExp) return expected.test(text);
  const wanted = normalize(String(expected));
  return exact ? text === wanted : text.toLowerCase().includes(wanted.toLowerCase());
}

function labelText(element: Element): string {
  const doc = element.ownerDocument;
  const texts: string[] = [];
  const id = element.getAttribute("id");
  if (id) doc.querySelectorAll(`label[for="${CSS.escape(id)}"]`).forEach((label) => texts.push(visibleText(label)));
  const wrapping = element.closest("label");
  if (wrapping) texts.push(visibleText(wrapping));
  return texts.join(" ");
}

/** The element's accessible name, simplified: aria-label, aria-labelledby, label, then text. */
export function accessibleName(element: Element): string {
  const aria = element.getAttribute("aria-label");
  if (aria) return normalize(aria);
  const labelledBy = element.getAttribute("aria-labelledby");
  if (labelledBy) {
    return normalize(
      labelledBy
        .split(/\s+/)
        .map((id) => element.ownerDocument.getElementById(id))
        .filter((e): e is HTMLElement => e !== null)
        .map(visibleText)
        .join(" "),
    );
  }
  if (/^(input|textarea|select)$/i.test(element.tagName)) {
    const type = element.getAttribute("type")?.toLowerCase();
    if (type === "submit" || type === "button" || type === "reset") return normalize(element.getAttribute("value") ?? "");
    return normalize(labelText(element) || element.getAttribute("placeholder") || element.getAttribute("title") || "");
  }
  return visibleText(element);
}

const textboxTypes = new Set(["", "text", "email", "tel", "url", "search"]);

/** The element's role, explicit or implicit, for the tags this practice uses. */
export function roleOf(element: Element): string | null {
  const explicit = element.getAttribute("role");
  if (explicit) return explicit.trim().split(/\s+/)[0];
  const tag = element.tagName.toLowerCase();
  const type = (element.getAttribute("type") ?? "").toLowerCase();
  switch (tag) {
    case "button":
      return "button";
    case "a":
      return element.hasAttribute("href") ? "link" : null;
    case "input":
      if (["button", "submit", "reset"].includes(type)) return "button";
      if (type === "checkbox") return "checkbox";
      if (type === "radio") return "radio";
      return textboxTypes.has(type) ? "textbox" : null;
    case "textarea":
      return "textbox";
    case "select":
      return "combobox";
    case "h1":
    case "h2":
    case "h3":
    case "h4":
    case "h5":
    case "h6":
      return "heading";
    case "table":
      return "table";
    case "thead":
    case "tbody":
    case "tfoot":
      return "rowgroup";
    case "tr":
      return "row";
    case "td":
      return "cell";
    case "th":
      return "columnheader";
    case "ul":
    case "ol":
      return "list";
    case "li":
      return "listitem";
    case "nav":
      return "navigation";
    case "img":
      return element.getAttribute("alt") === "" ? "presentation" : "img";
    default:
      return null;
  }
}

const sortInDocumentOrder = (elements: Element[]) =>
  [...new Set(elements)].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

function options(arg: Arg | undefined): { [key: string]: Arg } {
  return arg && typeof arg === "object" && !(arg instanceof RegExp) ? arg : {};
}

function requireText(name: string, arg: Arg | undefined): string | RegExp {
  if (typeof arg === "string" || arg instanceof RegExp) return arg;
  throw new LocatorSyntaxError(`${name}() needs a string or /regex/ as its first argument`);
}

function within(scopes: (Element | Document)[], pick: (scope: Element | Document) => Element[]) {
  return sortInDocumentOrder(scopes.flatMap(pick));
}

const descendants = (scope: Element | Document) => [...scope.querySelectorAll("*")];

function step(doc: Document, scopes: Element[] | null, call: Call, topLevel: boolean): Element[] {
  const from: (Element | Document)[] = scopes ?? [doc];
  const [first, second] = call.args;
  const opts = options(second);
  const exact = opts.exact === true;
  switch (call.name) {
    case "getByRole": {
      if (typeof first !== "string") throw new LocatorSyntaxError("getByRole() needs a role as a string, for example 'button'");
      const level = typeof opts.level === "number" ? opts.level : null;
      return within(from, (scope) =>
        descendants(scope).filter(
          (e) =>
            roleOf(e) === first &&
            (opts.name === undefined || textMatches(accessibleName(e), opts.name, exact)) &&
            (level === null || e.tagName.toLowerCase() === `h${level}`),
        ),
      );
    }
    case "getByLabel": {
      const text = requireText(call.name, first);
      return within(from, (scope) =>
        descendants(scope).filter(
          (e) =>
            /^(input|textarea|select)$/i.test(e.tagName) &&
            [labelText(e), e.getAttribute("aria-label") ?? ""].some((t) => t !== "" && textMatches(t, text, exact)),
        ),
      );
    }
    case "getByPlaceholder": {
      const text = requireText(call.name, first);
      return within(from, (scope) =>
        descendants(scope).filter((e) => e.hasAttribute("placeholder") && textMatches(e.getAttribute("placeholder")!, text, exact)),
      );
    }
    case "getByTestId": {
      const id = requireText(call.name, first);
      return within(from, (scope) =>
        descendants(scope).filter((e) => {
          const value = e.getAttribute("data-testid");
          return value !== null && (id instanceof RegExp ? id.test(value) : value === id);
        }),
      );
    }
    case "getByText": {
      const text = requireText(call.name, first);
      return within(from, (scope) =>
        descendants(scope).filter(
          (e) =>
            !/^(script|style|html|body|head)$/i.test(e.tagName) &&
            textMatches(visibleText(e), text, exact) &&
            ![...e.children].some((child) => textMatches(visibleText(child), text, exact)),
        ),
      );
    }
    case "locator": {
      if (typeof first !== "string") throw new LocatorSyntaxError("locator() needs a selector as a string");
      if (/^(xpath=|\/\/|\(|\.\.)/.test(first)) {
        if (!topLevel) {
          throw new LocatorSyntaxError(
            "This practice only evaluates XPath from page.locator(). Inside a chain, use CSS or a getBy… locator.",
          );
        }
        return xpath(doc, first.replace(/^xpath=/, ""));
      }
      return within(from, (scope) => css(scope, first));
    }
    default:
      throw new LocatorSyntaxError(`${call.name}() cannot start or continue a chain here`);
  }
}

function css(scope: Element | Document, selector: string): Element[] {
  try {
    return [...scope.querySelectorAll(selector)];
  } catch {
    throw new LocatorSyntaxError(`Not a valid CSS selector: ${selector}`);
  }
}

function xpath(doc: Document, expression: string): Element[] {
  let result: XPathResult;
  try {
    result = doc.evaluate(expression, doc, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
  } catch {
    throw new LocatorSyntaxError(`Not a valid XPath expression: ${expression}`);
  }
  const elements: Element[] = [];
  for (let n = 0; n < result.snapshotLength; n++) {
    const node = result.snapshotItem(n);
    if (node?.nodeType !== 1) {
      throw new LocatorSyntaxError("That XPath selects text or attributes, not elements. Select the element, for example //button[...]");
    }
    elements.push(node as Element);
  }
  return elements;
}

function playwright(doc: Document, parsed: Parsed): Outcome {
  let current: Element[] | null = null;
  parsed.calls.forEach((call, index) => {
    if (call.name === "filter") {
      if (current === null) throw new LocatorSyntaxError("filter() needs a locator before it");
      const opts = options(call.args[0]);
      if (opts.has !== undefined || opts.hasNot !== undefined) {
        throw new LocatorSyntaxError("This practice understands filter({ hasText }) and filter({ hasNotText }). Chain .getBy…() after the filter instead of has.");
      }
      current = current.filter(
        (e) =>
          (opts.hasText === undefined || textMatches(visibleText(e), opts.hasText, false)) &&
          (opts.hasNotText === undefined || !textMatches(visibleText(e), opts.hasNotText, false)),
      );
    } else if (call.name === "first" || call.name === "last" || call.name === "nth") {
      if (current === null) throw new LocatorSyntaxError(`${call.name}() needs a locator before it`);
      const list: Element[] = current;
      const n = call.name === "first" ? 0 : call.name === "last" ? list.length - 1 : Number(call.args[0]);
      if (call.name === "nth" && !Number.isInteger(call.args[0])) throw new LocatorSyntaxError("nth() needs a whole number");
      const index = n < 0 ? list.length + n : n;
      current = list[index] ? [list[index]] : [];
    } else {
      current = step(doc, current, call, index === 0);
    }
  });
  const elements: Element[] = current ?? [];
  let strict: string | null = null;
  let note: string | null = null;
  const action = parsed.action;
  if (action && action.name !== "count") {
    if (elements.length > 1) {
      strict = `Error: strict mode violation: locator resolved to ${elements.length} elements. ${action.name}() needs exactly one.`;
    } else if (elements.length === 0) {
      strict = `No element matches, so ${action.name}() would wait for one and then fail when the timeout runs out.`;
    } else if (action.name === "fill" && !/^(input|textarea)$/i.test(elements[0].tagName)) {
      strict = "Error: Element is not an <input>, <textarea> or [contenteditable] element.";
    } else {
      note = `${action.name}() would act on this one element.`;
    }
  } else if (action) {
    note = `count() returns ${elements.length}.`;
  }
  return { ok: true, elements, note, strict };
}

/** Runs a CSS selector, an XPath expression or a Playwright locator against the document. */
export function runLocator(doc: Document, mode: Mode, input: string): Outcome {
  const source = input.trim();
  if (source === "") return { ok: true, elements: [], note: null, strict: null };
  try {
    if (mode === "css") return { ok: true, elements: css(doc, source), note: null, strict: null };
    if (mode === "xpath") return { ok: true, elements: xpath(doc, source), note: null, strict: null };
    return playwright(doc, parsePlaywright(source));
  } catch (error) {
    if (error instanceof LocatorSyntaxError) return { ok: false, error: error.message };
    throw error;
  }
}
