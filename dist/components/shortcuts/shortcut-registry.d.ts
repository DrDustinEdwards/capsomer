export interface Shortcut {
    key: string | string[];
    label: string;
    about?: string;
    group: string;
    run: (e: KeyboardEvent) => void;
    when?: () => boolean;
}
export declare const SINGLE_KEYS_PREF = "cap-single-keys";
export declare const SEQUENCE_MS = 1200;
export declare const entries: Shortcut[];
interface Combo {
    key: string;
    ctrl: boolean;
    meta: boolean;
    alt: boolean;
    mod: boolean;
}
export declare function isMac(): boolean;
export declare function parseStep(step: string): Combo;
export declare const specsOf: (s: Shortcut) => string[];
export declare const stepsOf: (spec: string) => string[];
export declare function isSingleKey(spec: string): boolean;
export declare function matchesStep(step: string, e: KeyboardEvent): boolean;
export declare function singleKeysOn(): boolean;
export declare function singleKeysOff(): boolean;
export declare function clearPending(): void;
/**
 * True for an Enter that confirms an IME conversion (Japanese, Chinese, Korean input) and must not submit or act.
 * `isComposing` covers Chrome and Firefox; `keyCode` 229 covers Safari, which fires `compositionend` before the
 * confirming keydown and so reports `isComposing` false (WebKit bug 165004). Only meaningful behind an Enter check:
 * a phone keyboard reports 229 for ordinary keys too. (Modern Web Guidance, ime-safe-enter-submit.)
 */
export declare function isImeEnter(e: Pick<KeyboardEvent, "key" | "isComposing" | "keyCode">): boolean;
export declare function isTyping(target: EventTarget | null): boolean;
export declare function fire(s: Shortcut, e: KeyboardEvent): boolean;
export declare function listen(): void;
export declare function stop(): void;
export declare function registerKey(s: Shortcut): () => void;
export {};
