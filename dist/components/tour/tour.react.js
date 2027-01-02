import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef } from "react";
import { start } from "./tour.js";
export { available as tourAvailable } from "./tour.js";
// Renders tour.md's contract. The popover is in the markup, closed, holding the first step, so it server-renders; the
// behavior module fills it and moves it from step to step.
export function Tour({ steps, open, onEnd, labels = {} }) {
    const id = useId();
    const ref = useRef(null);
    // The tour starts when `open` turns true and keeps its place: a parent that renders again, with a new steps array or
    // a new onEnd, does not send it back to the first step.
    const latest = useRef({ steps, onEnd });
    useEffect(() => {
        latest.current = { steps, onEnd };
    });
    useEffect(() => {
        if (!open || !ref.current)
            return;
        return start(ref.current, latest.current.steps, {
            onEnd: (how, step) => latest.current.onEnd(how, step),
        });
    }, [open]);
    return (_jsxs("div", { ref: ref, className: "cap-popover cap-tour", popover: "manual", role: "dialog", "aria-labelledby": `${id}-title`, "aria-describedby": `${id}-text`, "data-arrow": "", children: [_jsxs("div", { className: "cap-popover-header", children: [_jsx("h2", { className: "cap-popover-title", id: `${id}-title`, "data-tour-title": "", children: steps[0]?.title }), _jsx("p", { className: "cap-popover-description", id: `${id}-text`, "data-tour-text": "", children: steps[0]?.text })] }), _jsx("span", { className: "cap-popover-arrow", "aria-hidden": "true" }), _jsxs("div", { className: "cap-tour-foot", children: [_jsx("span", { className: "cap-tour-count", "data-tour-count": "", "aria-live": "polite" }), _jsx("button", { type: "button", className: "cap-btn", "data-variant": "quiet", "data-size": "sm", "data-tour-skip": "", children: labels.skip ?? "Skip" }), _jsx("button", { type: "button", className: "cap-btn", "data-size": "sm", "data-tour-back": "", children: labels.back ?? "Back" }), _jsx("button", { type: "button", className: "cap-btn", "data-variant": "primary", "data-size": "sm", "data-tour-next": "", "data-tour-done": labels.done ?? "Done", children: labels.next ?? "Next" })] })] }));
}
