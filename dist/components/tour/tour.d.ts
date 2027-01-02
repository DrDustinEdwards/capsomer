import { type Side } from "../popover/popover.ts";
export interface TourStep {
    /** A CSS selector for the part of the page this step is about. A step whose target is not on the page is left out. */
    target: string;
    title: string;
    text: string;
    side?: Side;
}
export interface TourOptions {
    /** Called once when the tour ends: finished on its last step, or left early (Skip, Esc), with the step it was on. */
    onEnd?: (how: "done" | "skipped", step: number) => void;
}
/**
 * Starts a tour in `popup` (the markup in tour.md) and returns a function that stops it without calling onEnd.
 * When no step's target is on the page nothing opens, and onEnd is called at once with "skipped".
 */
export declare function start(popup: HTMLElement, steps: TourStep[], options?: TourOptions): () => void;
/** Whether any of the steps has its target on the page, so a control that offers the tour can hide when none does. */
export declare function available(steps: TourStep[]): boolean;
export declare function enhance(root?: ParentNode): () => void;
