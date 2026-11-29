// Small helpers shared by every React app in the network. No framework; the hooks are in hooks.react.tsx.

import { isHttpUrl, isSameOriginPath } from "@dustinedwards/site-runtime/url";

/** Joins class names, dropping the empty ones: `cn("cap-btn", busy && "is-busy")`. No merging. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** The element id a hash names: percent-decoded, or as written when it is not valid percent-encoding ("#%E0"). */
export function hashId(hash: string): string {
  try {
    return decodeURIComponent(hash);
  } catch {
    return hash;
  }
}

/** An address safe as an href: http(s) or a path on this site. A stored `javascript:` or `data:` address is not. */
export function linkable(href: unknown): href is string {
  return typeof href === "string" && (isHttpUrl(href) || isSameOriginPath(href));
}

/** `n` held to `lo` to `hi`; where `hi` is under `lo`, `lo`. */
export function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(n, Math.max(lo, hi)));
}

/** The `[data-cap-part="name"]` inside `root`. */
export const part = <T extends Element = HTMLElement>(root: ParentNode, name: string) =>
  root.querySelector<T>(`[data-cap-part='${name}']`);

/** A new element: its attributes (true sets an empty one, false and undefined leave it off), then its children. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | boolean | undefined> = {},
  ...kids: Array<Node | string | null | undefined>
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs))
    if (v !== undefined && v !== false) node.setAttribute(k, v === true ? "" : v);
  for (const kid of kids) if (kid != null) node.append(kid);
  return node;
}

/** Every run of white space as one space, the ends trimmed. */
export const oneLine = (s: string): string => s.replace(/\s+/g, " ").trim();

/** Where an arrow key, Home or End moves among `count` items from `at` (-1: none yet), or null for any other key.
The ends wrap; Left and Right swap in right to left; "both" takes either pair of arrows. */
export function rovingIndex(
  key: string,
  at: number,
  count: number,
  axis: "horizontal" | "vertical" | "both" = "horizontal",
  rtl = false,
): number | null {
  if (count <= 0) return null;
  const right = rtl ? "ArrowLeft" : "ArrowRight";
  const left = rtl ? "ArrowRight" : "ArrowLeft";
  const vertical = axis !== "horizontal";
  const horizontal = axis !== "vertical";
  if ((vertical && key === "ArrowDown") || (horizontal && key === right))
    return at < 0 ? 0 : (at + 1) % count;
  if ((vertical && key === "ArrowUp") || (horizontal && key === left))
    return at < 0 ? count - 1 : (at - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

/** Runs `attach` on every `[data-cap="name"]` under `root` (or `root`) not yet marked `data-cap-ready`; returns one detach function.
The root is the union type, not ParentNode: under @cloudflare/workers-types an HTMLFormElement is not a ParentNode. */
export function enhanceEach(
  root: ParentNode | Element | Document | DocumentFragment,
  name: string,
  attach: (el: HTMLElement) => (() => void) | void,
): () => void {
  const selector = `[data-cap='${name}']:not([data-cap-ready])`;
  const found = [...root.querySelectorAll<HTMLElement>(selector)];
  if (root instanceof HTMLElement && root.matches(selector)) found.unshift(root);
  const undo: Array<() => void> = [];
  for (const el of found) {
    el.dataset.capReady = "";
    const off = attach(el);
    undo.push(() => {
      off?.();
      delete el.dataset.capReady;
    });
  }
  return () => undo.forEach((f) => f());
}

/** `addEventListener` that records how to take itself off again: push onto `undo`, run them all to detach. */
export function listenInto(undo: Array<() => void>) {
  return <E extends Event>(
    target: EventTarget,
    type: string,
    fn: (e: E) => void,
    opts?: boolean | AddEventListenerOptions,
  ) => {
    target.addEventListener(type, fn as EventListener, opts);
    undo.push(() => target.removeEventListener(type, fn as EventListener, opts));
  };
}

/** "A, B, and C" (and "A and B"; "A, B, or C" with "or"): the platform's own list, in American English with its serial comma. */
export function listText(words: readonly string[], join: "and" | "or" = "and"): string {
  return new Intl.ListFormat("en-US", {
    type: join === "or" ? "disjunction" : "conjunction",
  }).format(words);
}

/** The reader asks for reduced motion (false where there is no window: a server, a test). */
export function reducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

let ids = 0;

/** A new id on every call, `prefix-1`, `prefix-2`: for a part a script gives an id to. */
export function uid(prefix: string): string {
  ids += 1;
  return `${prefix}-${ids}`;
}

// localStorage where usable, a page-long Map where it is refused (private window, full quota), so a choice still switches. The Map never shadows working storage.
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

/** Stores a value (null forgets it) and tells every reader on the page. */
export function writeStored(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    memory.delete(key);
  } catch {
    if (value === null) memory.delete(key);
    else memory.set(key, value);
  }
  for (const listener of listeners) listener();
}

/** Calls `listener` when a stored value changes here or in another tab. */
export function subscribeStored(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
