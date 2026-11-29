// The toolbar's behavior (WAI-ARIA APG Toolbar): one tab stop (roving tabindex), arrows move between
// controls (swapped right to left; Up and Down in a vertical bar), Home and End go to the ends, and
// the ends wrap. The control last focused keeps the stop.
import { enhanceEach, rovingIndex } from "../hooks/hooks.js";
// The controls a bar's arrows move between. A text field keeps its own arrows, so it does not belong in a toolbar.
const TOOLBAR_ITEMS = ":is(button, a[href]):not(:disabled, [hidden])";
// Gives one bar its single tab stop and arrow keys; `items` picks its controls. Returns a detach
// function. Controls added later join it: the bar is read on every key.
//
// Where the browser has focusgroup (Chrome 150, Edge 150), a plain toolbar takes
// `focusgroup="toolbar wrap"` and this script adds no roving, since two roving systems would fight.
// A bar with its own item set keeps the script. `keepFocus` works either way.
export const NATIVE_FOCUSGROUP = typeof HTMLElement !== "undefined" && "focusGroup" in HTMLElement.prototype;
function attachKeepFocus(bar, items, keepFocus) {
    if (!keepFocus)
        return () => { };
    const onDown = (e) => {
        if (e.target.closest(items))
            e.preventDefault();
    };
    const onUsed = (e) => {
        if (e.detail !== 0 || !e.target.closest(items))
            return;
        queueMicrotask(() => keepFocus()?.focus({ preventScroll: true }));
    };
    bar.addEventListener("pointerdown", onDown);
    bar.addEventListener("click", onUsed);
    return () => {
        bar.removeEventListener("pointerdown", onDown);
        bar.removeEventListener("click", onUsed);
    };
}
export function attachToolbar(bar, items = TOOLBAR_ITEMS, options = {}) {
    const detachKeep = attachKeepFocus(bar, items, options.keepFocus);
    if (NATIVE_FOCUSGROUP && items === TOOLBAR_ITEMS) {
        const had = bar.getAttribute("focusgroup");
        if (had === null) {
            const vertical = bar.getAttribute("aria-orientation") === "vertical";
            bar.setAttribute("focusgroup", vertical ? "toolbar wrap block" : "toolbar wrap");
        }
        return () => {
            detachKeep();
            if (had === null)
                bar.removeAttribute("focusgroup");
        };
    }
    const all = () => [...bar.querySelectorAll(items)];
    const stopOn = (el) => {
        for (const item of all())
            item.tabIndex = item === el ? 0 : -1;
    };
    const list = all();
    stopOn(list.find((el) => el.getAttribute("tabindex") === "0") ?? list[0]);
    const onFocus = (e) => {
        const t = e.target;
        if (all().includes(t))
            stopOn(t);
    };
    const onKey = (e) => {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey)
            return;
        const now = all();
        const at = now.indexOf(e.target);
        if (at < 0)
            return;
        const axis = bar.getAttribute("aria-orientation") === "vertical" ? "vertical" : "horizontal";
        const next = rovingIndex(e.key, at, now.length, axis, getComputedStyle(bar).direction === "rtl");
        if (next === null)
            return;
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
export function enhance(root = document) {
    return enhanceEach(root, "toolbar", (bar) => {
        return attachToolbar(bar);
    });
}
