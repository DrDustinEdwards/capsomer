import { type Page } from "@playwright/test";
export * from "./page.ts";
export declare const THEMES: readonly ["light", "dark"];
export type Theme = (typeof THEMES)[number];
export declare function eachTheme(body: (theme: Theme) => void): void;
declare global {
    interface Window {
        capRatio(a: string, b: string): number;
    }
}
export declare function visitStates(page: Page, name: string, theme: Theme, only?: string): Promise<void>;
export declare function enforceCsp(page: Page, name: string, policy: string): Promise<string[]>;
export declare const TRUSTED_TYPES = "require-trusted-types-for 'script'; trusted-types capsomer";
export declare function expectNoAxeViolations(page: Page, include?: string, options?: {
    baseUi?: boolean;
    exclude?: string;
    disableRules?: string[];
}): Promise<void>;
export declare function expectContrast(page: Page, checks: Array<{
    sel: string;
    what: string;
    part?: "color" | "border" | "outline";
    min?: number;
}>): Promise<void>;
export declare function expectNoOverflow(page: Page, widths?: readonly number[]): Promise<void>;
export declare function expectShellRenders(page: Page, paths: readonly string[], { signIn }?: {
    signIn?: string;
}): Promise<void>;
/** Starts recording, before the page loads, every console error and warning and every write to a `focusgroup`
attribute. A toolbar that hands its keys to Chromium's native focusgroup writes the attribute and, when it detaches,
makes Chromium log "focusgroup requires a recognized behavior token". Read the result with `focusgroupLog`. */
export declare function watchFocusgroup(page: Page): Promise<void>;
/** What `watchFocusgroup` recorded: console messages about focusgroup, and writes to the attribute. */
export declare function focusgroupLog(page: Page): Promise<string[]>;
/** Collects the page's console errors and uncaught exceptions from now on, leaving out failed resource loads. */
export declare function watchErrors(page: Page): string[];
