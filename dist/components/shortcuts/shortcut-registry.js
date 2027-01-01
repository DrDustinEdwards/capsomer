// The keyboard shortcut registry, with one document keydown listener, and nothing else: no "?" sheet, no
// opener, no lazy import. Everything that only registers a key or asks "is this typing?" imports this module
// (through registerKey), so a page that never opens the sheet loads none of it. register(), start() and the
// sheet are in shortcuts.ts, which keeps this module's state (one registry) and re-exports its names.
// Single-key shortcuts can be switched off and the choice is remembered (WCAG 2.1.4); Ctrl, Cmd and Alt
// shortcuts always work. The choice lives on <html> as data-cap-single-keys, which every component reads.
import { readStored } from "../hooks/hooks.js";
export const SINGLE_KEYS_PREF = "cap-single-keys";
export const SEQUENCE_MS = 1200;
export const entries = [];
// listening: the keydown listener is on.
let listening = false;
let pending = null;
export function isMac() {
    return typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
}
export function parseStep(step) {
    if (step.length === 1)
        return { key: step, ctrl: false, meta: false, alt: false, mod: false };
    const parts = step.split("+");
    let key = parts.pop() ?? "";
    if (key === "")
        key = "+";
    const mods = parts.map((m) => m.toLowerCase());
    return {
        key,
        ctrl: mods.includes("ctrl") || mods.includes("control"),
        meta: mods.includes("meta") || mods.includes("cmd"),
        alt: mods.includes("alt") || mods.includes("option"),
        mod: mods.includes("mod"),
    };
}
export const specsOf = (s) => (Array.isArray(s.key) ? s.key : [s.key]);
export const stepsOf = (spec) => spec.trim().split(/\s+/);
export function isSingleKey(spec) {
    return stepsOf(spec).every((step) => {
        const c = parseStep(step);
        return !c.ctrl && !c.meta && !c.alt && !c.mod;
    });
}
export function matchesStep(step, e) {
    const c = parseStep(step);
    const mac = isMac();
    const ctrl = c.ctrl || (c.mod && !mac);
    const meta = c.meta || (c.mod && mac);
    if (e.ctrlKey !== ctrl || e.metaKey !== meta || e.altKey !== c.alt)
        return false;
    if (!ctrl && !meta && !c.alt)
        return e.key === c.key;
    // With a modifier, case does not matter, and Alt's altered characters are read by code.
    if (e.key.toLowerCase() === c.key.toLowerCase())
        return true;
    return /^[a-z]$/i.test(c.key) && e.code === `Key${c.key.toUpperCase()}`;
}
export function singleKeysOn() {
    return (typeof document === "undefined" || document.documentElement.dataset.capSingleKeys !== "off");
}
export function singleKeysOff() {
    return !singleKeysOn();
}
// Forgets a half-typed sequence (the first key of g o). setSingleKeys() in shortcuts.ts calls it.
export function clearPending() {
    pending = null;
}
if (typeof document !== "undefined" &&
    !document.documentElement.dataset.capSingleKeys &&
    readStored(SINGLE_KEYS_PREF) === "off") {
    document.documentElement.dataset.capSingleKeys = "off";
}
// Keys typed into a field belong to the field. Checkboxes, radios and buttons are not
// typing, so shortcuts still work while one has focus.
const NOT_TYPING = new Set([
    "checkbox",
    "radio",
    "button",
    "submit",
    "reset",
    "range",
    "color",
    "file",
    "image",
]);
/**
 * True for an Enter that confirms an IME conversion (Japanese, Chinese, Korean input) and must not submit or act.
 * `isComposing` covers Chrome and Firefox; `keyCode` 229 covers Safari, which fires `compositionend` before the
 * confirming keydown and so reports `isComposing` false (WebKit bug 165004). Only meaningful behind an Enter check:
 * a phone keyboard reports 229 for ordinary keys too. (Modern Web Guidance, ime-safe-enter-submit.)
 */
export function isImeEnter(e) {
    return e.key === "Enter" && (e.isComposing || e.keyCode === 229);
}
export function isTyping(target) {
    if (!(target instanceof Element))
        return false;
    if (target instanceof HTMLInputElement)
        return !NOT_TYPING.has(target.type);
    if (target.closest("textarea, select, [role='textbox'], [role='combobox'], [role='searchbox']"))
        return true;
    return target instanceof HTMLElement && target.isContentEditable;
}
function modalOpen() {
    try {
        return !!document.querySelector("dialog:modal");
    }
    catch {
        return !!document.querySelector("dialog[open]");
    }
}
export function fire(s, e) {
    if (s.when && !s.when())
        return false;
    e.preventDefault();
    s.run(e);
    return true;
}
function onKeyDown(e) {
    if (e.defaultPrevented || e.isComposing || isImeEnter(e))
        return;
    if (e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "Meta")
        return;
    // A modal dialog owns the keyboard while it is open.
    if (modalOpen()) {
        pending = null;
        return;
    }
    const singles = singleKeysOn() && !isTyping(e.target);
    const now = Date.now();
    const before = pending;
    pending = null;
    if (before && singles && now - before.at <= SEQUENCE_MS) {
        for (const s of entries) {
            for (const spec of specsOf(s)) {
                const steps = stepsOf(spec);
                if (steps.length === 2 &&
                    steps[0] === before.step &&
                    matchesStep(steps[1] ?? "", e) &&
                    fire(s, e))
                    return;
            }
        }
    }
    for (const s of entries) {
        for (const spec of specsOf(s)) {
            const steps = stepsOf(spec);
            if (steps.length !== 1)
                continue;
            if (isSingleKey(spec) && !singles)
                continue;
            if (matchesStep(spec, e) && fire(s, e))
                return;
        }
    }
    // The first key of a sequence: wait for the second.
    if (!singles)
        return;
    for (const s of entries) {
        for (const spec of specsOf(s)) {
            const steps = stepsOf(spec);
            const first = steps[0] ?? "";
            if (steps.length === 2 && isSingleKey(spec) && matchesStep(first, e)) {
                pending = { step: first, at: now };
                return;
            }
        }
    }
}
export function listen() {
    if (listening || typeof document === "undefined")
        return;
    listening = true;
    document.addEventListener("keydown", onKeyDown);
}
export function stop() {
    if (typeof document !== "undefined")
        document.removeEventListener("keydown", onKeyDown);
    listening = false;
    entries.length = 0;
    pending = null;
}
// Adds a shortcut without offering the "?" sheet. Keeps the sheet out of bundles that reach the registry only
// through this: a classic /site.js inlines the sheet's lazy import.
export function registerKey(s) {
    listen();
    entries.push(s);
    return () => {
        const i = entries.indexOf(s);
        if (i >= 0)
            entries.splice(i, 1);
    };
}
