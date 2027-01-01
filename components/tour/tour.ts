// A guided tour: one popover that moves from one part of the page to the next, a step at a time. The page under it
// stays usable (no backdrop, no focus trap), so a person can press the very control a step points at.
import { enhanceEach, listenInto } from "../hooks/hooks.ts";
import { openAt, type Side } from "../popover/popover.ts";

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

const visible = (el: Element) => el.getClientRects().length > 0;

/** The steps whose target is on the page and showing, each with the element found. */
function present(steps: TourStep[]): Array<TourStep & { el: HTMLElement }> {
  return steps.flatMap((step) => {
    const el = [...document.querySelectorAll<HTMLElement>(step.target)].find(visible);
    return el ? [{ ...step, el }] : [];
  });
}

/**
 * Starts a tour in `popup` (the markup in tour.md) and returns a function that stops it without calling onEnd.
 * When no step's target is on the page nothing opens, and onEnd is called at once with "skipped".
 */
export function start(
  popup: HTMLElement,
  steps: TourStep[],
  options: TourOptions = {},
): () => void {
  const found = present(steps);
  // Nothing to show: say so, so the caller's open state does not stay on with no tour on the page.
  if (found.length === 0) {
    options.onEnd?.("skipped", 0);
    return () => undefined;
  }
  const part = (name: string) => popup.querySelector<HTMLElement>(`[data-tour-${name}]`);
  const title = part("title");
  const text = part("text");
  const count = part("count");
  const back = part("back");
  const next = part("next");
  const returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const nextLabel = next?.textContent ?? "";
  const undo: Array<() => void> = [];
  const on = listenInto(undo);
  let at = 0;
  let close: (() => void) | undefined;
  let marked: HTMLElement | undefined;

  const unmark = () => {
    if (marked) delete marked.dataset.tourTarget;
    marked = undefined;
  };
  const show = (index: number) => {
    at = index;
    const step = found[at]!;
    unmark();
    marked = step.el;
    marked.dataset.tourTarget = "";
    if (title) title.textContent = step.title;
    if (text) text.textContent = step.text;
    if (count) count.textContent = `${at + 1} of ${found.length}`;
    if (back) back.hidden = at === 0;
    if (next)
      next.textContent = at === found.length - 1 ? (next.dataset.tourDone ?? "Done") : nextLabel;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    step.el.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    close?.();
    close = openAt(popup, step.el, { side: step.side ?? "bottom", align: "start" });
    (next ?? popup).focus({ preventScroll: true });
  };
  const stop = () => {
    close?.();
    close = undefined;
    unmark();
    undo.forEach((f) => f());
    if (next) next.textContent = nextLabel;
  };
  const end = (how: "done" | "skipped") => {
    stop();
    returnTo?.focus({ preventScroll: true });
    options.onEnd?.(how, at);
  };

  if (next) on(next, "click", () => (at === found.length - 1 ? end("done") : show(at + 1)));
  if (back) on(back, "click", () => show(at - 1));
  popup.querySelectorAll<HTMLElement>("[data-tour-skip]").forEach((el) => {
    on(el, "click", () => end("skipped"));
  });
  on(document, "keydown", (event) => {
    if ((event as KeyboardEvent).key === "Escape") end("skipped");
  });
  show(0);
  return stop;
}

/** Whether any of the steps has its target on the page, so a control that offers the tour can hide when none does. */
export function available(steps: TourStep[]): boolean {
  return present(steps).length > 0;
}

// Attaches to every [data-cap="tour"] under root: its steps are the JSON in data-steps, and any
// [data-tour-start="<its id>"] control on the page starts it.
export function enhance(root: ParentNode = document): () => void {
  return enhanceEach(root, "tour", (popup) => {
    const undo: Array<() => void> = [];
    const on = listenInto(undo);
    let stop: (() => void) | undefined;
    const steps = () => JSON.parse(popup.dataset.steps ?? "[]") as TourStep[];
    document
      .querySelectorAll<HTMLElement>(`[data-tour-start="${CSS.escape(popup.id)}"]`)
      .forEach((control) => {
        on(control, "click", () => {
          stop?.();
          stop = start(popup, steps());
        });
      });
    return () => {
      stop?.();
      undo.forEach((f) => f());
    };
  });
}
