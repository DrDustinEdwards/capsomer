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
// Where the browser has focusgroup (Chrome 150, Edge 150), a plain toolbar takes
// `focusgroup="toolbar wrap"` and this script adds no roving, since two roving systems would fight.
// A bar with its own item set keeps the script. `keepFocus` works either way.
export const NATIVE_FOCUSGROUP =
  typeof HTMLElement !== "undefined" && "focusGroup" in HTMLElement.prototype;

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
  if (NATIVE_FOCUSGROUP && items === TOOLBAR_ITEMS) {
    const had = bar.getAttribute("focusgroup");
    if (had === null) {
      const vertical = bar.getAttribute("aria-orientation") === "vertical";
      bar.setAttribute("focusgroup", vertical ? "toolbar wrap block" : "toolbar wrap");
    }
    return () => {
      detachKeep();
      if (had === null) bar.removeAttribute("focusgroup");
    };
  }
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
