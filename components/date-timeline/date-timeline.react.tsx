import { formatDate } from "../time/time.ts";

// A short run of dated steps in the order they fall, the next one marked and the past ones quiet (date-timeline.md).

export type DateStepState = "past" | "next" | "later";

export interface DateStep {
  key: string;
  label: string;
  at: Date | string | number;
  state: DateStepState;
}

// The timeline's own visible words.
export interface DateTimelineLabels {
  // The flag on the next step.
  next: string;
  // Said after a past step's time, to a screen reader only.
  passed: string;
}

const DEFAULT_LABELS: DateTimelineLabels = { next: "Next", passed: "passed" };

export interface DateTimelineProps {
  steps: readonly DateStep[];
  // The list's name for a screen reader: "The meeting's dates, earliest first".
  label: string;
  // An IANA zone the dates and times are written in. Default UTC, so the server and the browser agree.
  zone?: string;
  // Leave the time of day off a step (dates only).
  dateOnly?: boolean;
  labels?: Partial<DateTimelineLabels>;
}

export function DateTimeline({
  steps,
  label,
  zone = "UTC",
  dateOnly = false,
  labels: custom,
}: DateTimelineProps) {
  const labels = { ...DEFAULT_LABELS, ...custom };
  return (
    <div className="cap-date-timeline">
      <ol className="cap-date-timeline-list" aria-label={label}>
        {steps.map((step) => {
          const at = new Date(step.at);
          return (
            <li
              key={step.key}
              className="cap-date-step"
              data-state={step.state}
              aria-current={step.state === "next" ? "date" : undefined}
            >
              <span className="cap-date-step-dot" aria-hidden="true" />
              <span className="cap-date-step-label">{step.label}</span>
              <time className="cap-date-step-date" dateTime={at.toISOString()}>
                {formatDate(at, { style: "medium", zone })}
              </time>
              {dateOnly ? null : (
                <span className="cap-date-step-time">
                  {formatDate(at, { style: "time", zone })}
                </span>
              )}
              {step.state === "next" ? (
                <span className="cap-date-step-flag">{labels.next}</span>
              ) : null}
              {step.state === "past" ? (
                <span className="cap-sr-only">{`, ${labels.passed}`}</span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
