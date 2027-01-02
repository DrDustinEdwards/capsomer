import { type Shortcut } from "./shortcut-registry.ts";
export { SINGLE_KEYS_PREF, SEQUENCE_MS, isMac, parseStep, stepsOf, isSingleKey, singleKeysOn, singleKeysOff, isImeEnter, isTyping, fire, stop, registerKey, type Shortcut, } from "./shortcut-registry.ts";
export declare const SINGLE_KEYS_NOTE = "Turn these off if they clash with a screen reader. Shortcuts with Ctrl or \u2318 keep working.";
export declare function setSingleKeys(on: boolean, opts?: {
    remember?: boolean;
}): void;
export declare function start(): void;
export declare function register(s: Shortcut): () => void;
export declare function list(): Shortcut[];
export declare function modifiedShortcutFor(e: KeyboardEvent): Shortcut | undefined;
export declare function setSheetOpener(fn: (() => void) | null): void;
export declare function enhance(root?: ParentNode): () => void;
