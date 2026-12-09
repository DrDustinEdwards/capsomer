// The toolbar's behavior (WAI-ARIA APG Toolbar): one tab stop (roving tabindex), arrows move between
// controls (swapped right to left; Up and Down in a vertical bar), Home and End go to the ends, and
// the ends wrap. The control last focused keeps the stop.
import { enhanceEach, rovingIndex } from "../hooks/hooks.js";
// The controls a bar's arrows move between. A text field keeps its own arrows, so it does not belong in a toolbar.
const TOOLBAR_ITEMS = ":is(button, a[href]):not(:disabled, [hidden])";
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
