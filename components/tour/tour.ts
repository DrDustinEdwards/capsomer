// A guided tour: one card that goes from one part of the page to the next, a step at a time, with a ring around
// that part that glides there ahead of it. The page under it stays usable (no backdrop, no focus trap), so a person can press the very control a
// step points at.
import { enhanceEach, listenInto } from "../hooks/hooks.ts";
import { isOpen, place, type Side } from "../popover/popover.ts";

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

/** How near the window's top or bottom a part may sit before the page scrolls to center it, in px. */
const SCROLL_EDGE = 96;
/** How long the ring takes to reach the next part, after which the card comes back: tour.css's --dur-slow. */
const GLIDE_MS = 400;

/** The card's distance from the part, in px: clear of the ring, with room for the pointer between them. */
const CARD_GAP = 16;

/** Where the pointer stands along a card that sits under or over a part wider than itself, in px from its left. */
const POINTER_INSET = 40;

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
  let marked: HTMLElement | undefined;
  let settle: number | undefined;
  // The ring: a box over the step's part, in the page at the part's place in the document, so scrolling carries it
  // along with no script and a step change can glide it to the next part.
  const spot = document.createElement("div");
  spot.className = "cap-tour-spot";
  spot.setAttribute("aria-hidden", "true");
  document.body.append(spot);

  const unmark = () => {
    if (marked) delete marked.dataset.tourTarget;
    marked = undefined;
  };
  const ring = () => {
    const r = found[at]!.el.getBoundingClientRect();
    spot.style.setProperty("--cap-tour-x", `${Math.round(r.left + window.scrollX)}px`);
    spot.style.setProperty("--cap-tour-y", `${Math.round(r.top + window.scrollY)}px`);
    spot.style.setProperty("--cap-tour-w", `${Math.round(r.width)}px`);
    spot.style.setProperty("--cap-tour-h", `${Math.round(r.height)}px`);
  };
  const card = () => {
    const step = found[at]!;
    if (!isOpen(popup)) return;
    const { side } = place(step.el, popup, {
      side: step.side ?? "bottom",
      align: "start",
      offset: CARD_GAP,
    });
    // A part wider than the card has its middle past the card's far corner: the pointer stands near the card's
    // start instead, over the part, where the eye begins.
    const wide = step.el.getBoundingClientRect().width > popup.offsetWidth;
    if (wide && (side === "top" || side === "bottom"))
      popup.style.setProperty("--cap-arrow-x", `${POINTER_INSET}px`);
  };
  const put = () => {
    ring();
    card();
  };
  const fill = () => {
    const step = found[at]!;
    if (title) title.textContent = step.title;
    if (text) text.textContent = step.text;
    if (count) count.textContent = `${at + 1} of ${found.length}`;
    if (back) back.hidden = at === 0;
    if (next)
      next.textContent = at === found.length - 1 ? (next.dataset.tourDone ?? "Done") : nextLabel;
    card();
  };
  const arrive = () => {
    window.clearTimeout(settle);
    settle = undefined;
    fill();
    delete popup.dataset.tourMoving;
    delete spot.dataset.tourMoving;
  };
  const show = (index: number) => {
    const first = !isOpen(popup);
    at = index;
    const step = found[at]!;
    unmark();
    marked = step.el;
    marked.dataset.tourTarget = "";
    // The page moves only when the part is out of view or too near an edge to leave the card room.
    const r = step.el.getBoundingClientRect();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (r.top < SCROLL_EDGE || r.bottom > window.innerHeight - SCROLL_EDGE)
      step.el.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    if (first || reduced) {
      if (first) popup.showPopover();
      ring();
      arrive();
    } else {
      // The ring glides to the next part; the card goes out of sight, and comes back at the new place with the
      // new words once the ring is there (driver.js's order). A second press before then sends both on to the step after.
      popup.dataset.tourMoving = spot.dataset.tourMoving = "";
      ring();
      window.clearTimeout(settle);
      settle = window.setTimeout(arrive, GLIDE_MS);
    }
    (next ?? popup).focus({ preventScroll: true });
  };
  const stop = () => {
    window.clearTimeout(settle);
    delete popup.dataset.tourMoving;
    if (isOpen(popup)) popup.hidePopover();
    spot.remove();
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
  on(window, "resize", put);
  // Capture, so a scroll inside any panel is heard: it moves the part, and the card with it.
  window.addEventListener("scroll", put, true);
  undo.push(() => window.removeEventListener("scroll", put, true));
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
