import { useEffect, useId, useRef } from "react";
import { start, type TourOptions, type TourStep } from "./tour.ts";

export type { TourStep } from "./tour.ts";
export { available as tourAvailable } from "./tour.ts";

export interface TourProps {
  steps: TourStep[];
  /** The tour runs while this is true. Set it false from onEnd. */
  open: boolean;
  onEnd: NonNullable<TourOptions["onEnd"]>;
  labels?: { skip?: string; back?: string; next?: string; done?: string };
}

// Renders tour.md's contract. The popover is in the markup, closed, holding the first step, so it server-renders; the
// behavior module fills it and moves it from step to step.
export function Tour({ steps, open, onEnd, labels = {} }: TourProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  // The tour starts when `open` turns true and keeps its place: a parent that renders again, with a new steps array or
  // a new onEnd, does not send it back to the first step.
  const latest = useRef({ steps, onEnd });
  useEffect(() => {
    latest.current = { steps, onEnd };
  });
  useEffect(() => {
    if (!open || !ref.current) return;
    return start(ref.current, latest.current.steps, {
      onEnd: (how, step) => latest.current.onEnd(how, step),
    });
  }, [open]);
  return (
    <div
      ref={ref}
      className="cap-popover cap-tour"
      popover="manual"
      role="dialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      data-arrow=""
    >
      <div className="cap-popover-header">
        <h2 className="cap-popover-title" id={`${id}-title`} data-tour-title="">
          {steps[0]?.title}
        </h2>
        <p className="cap-popover-description" id={`${id}-text`} data-tour-text="">
          {steps[0]?.text}
        </p>
      </div>
      <span className="cap-popover-arrow" aria-hidden="true" />
      <div className="cap-tour-foot">
        <span className="cap-tour-count" data-tour-count="" aria-live="polite" />
        <button
          type="button"
          className="cap-btn"
          data-variant="quiet"
          data-size="sm"
          data-tour-skip=""
        >
          {labels.skip ?? "Skip"}
        </button>
        <button type="button" className="cap-btn" data-size="sm" data-tour-back="">
          {labels.back ?? "Back"}
        </button>
        <button
          type="button"
          className="cap-btn"
          data-variant="primary"
          data-size="sm"
          data-tour-next=""
          data-tour-done={labels.done ?? "Done"}
        >
          {labels.next ?? "Next"}
        </button>
      </div>
    </div>
  );
}
