// Mounts the date timeline specimens. Every element with data-mount="<state>" gets that state.
import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { DateTimeline, type DateStep, type DateStepState } from "./date-timeline.react.tsx";

const DATES: Array<[string, string, string]> = [
  ["open", "Call for abstracts", "2026-09-01T14:00:00Z"],
  ["early", "Early registration ends", "2026-11-15T06:00:00Z"],
  ["due", "Abstracts due", "2026-12-18T05:59:00Z"],
  ["notice", "Decisions sent", "2027-01-20T18:00:00Z"],
  ["meeting", "Meeting", "2027-03-06T15:00:00Z"],
];

const steps = (states: DateStepState[]): DateStep[] =>
  DATES.map(([key, label, at], i) => ({
    key,
    label,
    at: new Date(at),
    state: states[i] ?? "later",
  }));

const MIXED = steps(["past", "past", "next", "later", "later"]);
const LABEL = "Submission dates, earliest first";

const SPECIMENS: Record<string, () => ReactNode> = {
  default: () => <DateTimeline label={LABEL} steps={MIXED} zone="America/Chicago" />,
  "default-narrow": () => (
    <DateTimeline label={`${LABEL} (narrow)`} steps={MIXED} zone="America/Chicago" />
  ),
  past: () => (
    <DateTimeline
      label={LABEL}
      steps={steps(["past", "past", "past", "past", "past"])}
      zone="America/Chicago"
    />
  ),
  later: () => (
    <DateTimeline
      label={LABEL}
      steps={steps(["later", "later", "later", "later", "later"])}
      zone="America/Chicago"
    />
  ),
  dates: () => <DateTimeline label={LABEL} steps={MIXED} zone="America/Chicago" dateOnly />,
  labels: () => (
    <DateTimeline
      label={LABEL}
      steps={MIXED}
      zone="Europe/Berlin"
      labels={{ next: "Up Next", passed: "done" }}
    />
  ),
};

for (const el of Array.from(document.querySelectorAll<HTMLElement>("[data-mount]"))) {
  const render = SPECIMENS[el.dataset.mount ?? ""];
  if (render) createRoot(el).render(<StrictMode>{render()}</StrictMode>);
}
