// Mounts the React tour specimen: a parent that renders again on every press of Render Again and passes a new steps
// array each time, a tour none of whose steps is on the page, and what onEnd and tourAvailable said.
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { Tour, tourAvailable, type TourStep } from "./tour.react.tsx";

const MISSING: TourStep[] = [
  { target: "#react-missing", title: "Not Here", text: "Nothing to show." },
];

function Specimen() {
  const [open, setOpen] = useState<"here" | "missing" | null>(null);
  const [renders, setRenders] = useState(0);
  const [ended, setEnded] = useState("not yet");
  const steps: TourStep[] = [
    { target: "#react-first", title: "Badges", text: "Print a sheet of name badges." },
    { target: "#react-second", title: "Check-In", text: "Scan a ticket at the door." },
  ];
  return (
    <div className="cap-specimen-row">
      <button type="button" className="cap-btn" onClick={() => setOpen("here")}>
        Start the React Tour
      </button>
      <button type="button" className="cap-btn" onClick={() => setOpen("missing")}>
        Start a Tour of Nothing
      </button>
      <button type="button" className="cap-btn" onClick={() => setRenders(renders + 1)}>
        Render Again
      </button>
      <p id="react-said">
        Rendered {renders} more times. Ended: {ended}. A tour of nothing is available:{" "}
        {String(tourAvailable(MISSING))}.
      </p>
      <Tour
        steps={open === "missing" ? MISSING : steps}
        open={open !== null}
        onEnd={(how, step) => {
          setOpen(null);
          setEnded(`${how} at step ${step + 1}`);
        }}
      />
    </div>
  );
}

for (const el of Array.from(document.querySelectorAll<HTMLElement>('[data-mount="react"]'))) {
  createRoot(el).render(
    <StrictMode>
      <Specimen />
    </StrictMode>,
  );
}
