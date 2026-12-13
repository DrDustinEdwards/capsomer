// The keyboard shortcut registry and the "?" sheet that lists it. The registry itself (state, the keydown listener,
// registerKey, the single-key switch) is shortcut-registry.ts; this module adds register(), start(), list() and the
// sheet's opener and lazy loader, and re-exports the registry's names so this stays the one public entry. A module
// that needs only registerKey, isTyping and the like imports shortcut-registry.ts directly and leaves the sheet out.
import { writeStored } from "../hooks/hooks.js";
import { entries, SINGLE_KEYS_PREF, clearPending, listen, isSingleKey, matchesStep, registerKey, specsOf, stepsOf, } from "./shortcut-registry.js";
export { SINGLE_KEYS_PREF, SEQUENCE_MS, isMac, parseStep, stepsOf, isSingleKey, singleKeysOn, singleKeysOff, isImeEnter, isTyping, fire, stop, registerKey, } from "./shortcut-registry.js";
// The built-in sheet (shortcuts-sheet.ts) loads the first time it is asked for, so a page that never
// presses "?" never downloads it. A server build (Vite sets import.meta.env.SSR) leaves the chunk out:
// nothing presses a key there.
const loadSheet = () => import.meta.env?.SSR
    ? Promise.reject(new Error("shortcuts: the sheet opens only in a browser"))
    : import("./shortcuts-sheet.js");
const openBuiltIn = (opener) => void loadSheet().then((m) => m.openShortcutSheet(opener ?? document.activeElement));
let sheetOpener = () => openBuiltIn();
export const SINGLE_KEYS_NOTE = "Turn these off if they clash with a screen reader. Shortcuts with Ctrl or ⌘ keep working.";
export function setSingleKeys(on, opts = {}) {
    if (opts.remember !== false)
        writeStored(SINGLE_KEYS_PREF, on ? "on" : "off");
    clearPending();
    if (typeof document === "undefined")
        return;
    document.documentElement.dataset.capSingleKeys = on ? "on" : "off";
    document.dispatchEvent(new CustomEvent("cap-single-keys", { detail: { on } }));
}
const helpEntry = {
    key: "?",
    label: "Show keyboard shortcuts",
    group: "General",
    run: () => sheetOpener(),
};
// Installs the one listener and the "?" shortcut. Called by register(); safe to call again. stop() empties the
// registry, so "?" is installed exactly when it is in it.
export function start() {
    listen();
    if (typeof document === "undefined" || entries.includes(helpEntry))
        return;
    entries.unshift(helpEntry);
}
export function register(s) {
    start();
    return registerKey(s);
}
export function list() {
    start();
    return entries.slice();
}
// The Ctrl, Cmd or Alt shortcut this key matches, if any, and whether its `when` allows it. Lets a surface
// open over the page (the sheet) pass such keys through: Ctrl K in the help sheet opens the command menu.
export function modifiedShortcutFor(e) {
    for (const s of entries) {
        if (s.when && !s.when())
            continue;
        for (const spec of specsOf(s)) {
            if (stepsOf(spec).length === 1 && !isSingleKey(spec) && matchesStep(spec, e))
                return s;
        }
    }
    return undefined;
}
export function setSheetOpener(fn) {
    sheetOpener = fn ?? (() => openBuiltIn());
}
export function enhance(root = document) {
    start();
    const undo = [];
    let gone = false;
    const sheets = root.querySelectorAll("dialog.cap-keys[data-cap='shortcuts']:not([data-cap-ready])");
    if (sheets.length)
        void loadSheet().then((m) => {
            if (!gone)
                for (const sheet of sheets)
                    undo.push(m.wireSheet(sheet));
        });
    for (const btn of root.querySelectorAll("[data-cap-keys-open]:not([data-cap-ready])")) {
        btn.dataset.capReady = "";
        const onClick = () => openBuiltIn(btn);
        btn.addEventListener("click", onClick);
        undo.push(() => {
            btn.removeEventListener("click", onClick);
            delete btn.dataset.capReady;
        });
    }
    return () => {
        gone = true;
        undo.forEach((f) => f());
    };
}
