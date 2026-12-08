// The toolbar's behavior (WAI-ARIA APG Toolbar): one tab stop (roving tabindex), arrows move between
// controls (swapped right to left; Up and Down in a vertical bar), Home and End go to the ends, and
// the ends wrap. The control last focused keeps the stop.

import { enhanceEach, rovingIndex } from "../hooks/hooks.ts";

// The controls a bar's arrows move between. A text field keeps its own arrows, so it does not belong in a toolbar.
const TOOLBAR_ITEMS = ":is(button, a[href]):not(:disabled, [hidden])";

export interface ToolbarOptions {
  // An editor's formatting bar: a pointer press does not take focus from the editor (caret and
  // selection stay), and a control used from the keyboard hands focus back to the editor after it runs.
  keepFocus?: () => HTMLElement | null;
}

// Gives one bar its single tab stop and arrow keys; `items` picks its controls. Returns a detach
// function. Controls added later join it: the bar is read on every key.
//
// This script roves on every browser; it does not hand a plain bar to the native `focusgroup`
// attribute. Chrome and Edge 150 and later do read `focusgroup="toolbar wrap"` and move focus the
// same way (checked in Chromium 158), but Chromium logs the console error "focusgroup requires a
// recognized behavior token" whenever the attribute is removed again (detach, a React effect
// cleanup), and the syntax is still moving (Open UI explainer; no other engine ships it). One
// script keeps the keys the same in every browser and every version. Revisit when focusgroup is
// in the HTML standard and in Firefox and Safari, and removing the attribute logs nothing.
// `keepFocus` works as before.

function attachKeepFocus(bar: HTMLElement, items: string, keepFocus: ToolbarOptions["keepFocus"]) {
  if (!keepFocus) return () => {};
  const onDown = (e: PointerEvent) => {
    if ((e.target as Element).closest(items)) e.preventDefault();
  };
  const onUsed = (e: MouseEvent) => {
    if (e.detail !== 0 || !(e.target as Element).closest(items)) return;
    queueMicrotask(() => keepFocus()?.focus({ preventScroll: true }));
  };
  bar.addEventListener("pointerdown", onDown);
  bar.addEventListener("click", onUsed);
  return () => {
    bar.removeEventListener("pointerdown", onDown);
    bar.removeEventListener("click", onUsed);
  };
}

export function attachToolbar(
  bar: HTMLElement,
  items = TOOLBAR_ITEMS,
  options: ToolbarOptions = {},
): () => void {
  const detachKeep = attachKeepFocus(bar, items, options.keepFocus);
  const all = () => [...bar.querySelectorAll<HTMLElement>(items)];
  const stopOn = (el: HTMLElement | undefined) => {
    for (const item of all()) item.tabIndex = item === el ? 0 : -1;
  };
  const list = all();
  stopOn(list.find((el) => el.getAttribute("tabindex") === "0") ?? list[0]);
  const onFocus = (e: FocusEvent) => {
    const t = e.target as HTMLElement;
    if (all().includes(t)) stopOn(t);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const now = all();
    const at = now.indexOf(e.target as HTMLElement);
    if (at < 0) return;
    const axis = bar.getAttribute("aria-orientation") === "vertical" ? "vertical" : "horizontal";
    const next = rovingIndex(
      e.key,
      at,
      now.length,
      axis,
      getComputedStyle(bar).direction === "rtl",
    );
    if (next === null) return;
    e.preventDefault();
    now[next]?.focus();
  };
  bar.addEventListener("focusin", onFocus);
  bar.addEventListener("keydown", onKey);
  return () => {
    bar.removeEventListener("focusin", onFocus);
    bar.removeEventListener("keydown", onKey);
    detachKeep();
  };
}

export function enhance(root: ParentNode = document): () => void {
  return enhanceEach(root, "toolbar", (bar) => {
    return attachToolbar(bar);
  });
}
