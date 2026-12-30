import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { formatDate } from "../time/time.js";
const DEFAULT_LABELS = { next: "Next", passed: "passed" };
export function DateTimeline({ steps, label, zone = "UTC", dateOnly = false, labels: custom, }) {
    const labels = { ...DEFAULT_LABELS, ...custom };
    return (_jsx("div", { className: "cap-date-timeline", children: _jsx("ol", { className: "cap-date-timeline-list", "aria-label": label, children: steps.map((step) => {
                const at = new Date(step.at);
                return (_jsxs("li", { className: "cap-date-step", "data-state": step.state, "aria-current": step.state === "next" ? "date" : undefined, children: [_jsx("span", { className: "cap-date-step-dot", "aria-hidden": "true" }), _jsx("span", { className: "cap-date-step-label", children: step.label }), _jsx("time", { className: "cap-date-step-date", dateTime: at.toISOString(), children: formatDate(at, { style: "medium", zone }) }), dateOnly ? null : (_jsx("span", { className: "cap-date-step-time", children: formatDate(at, { style: "time", zone }) })), step.state === "next" ? (_jsx("span", { className: "cap-date-step-flag", children: labels.next })) : null, step.state === "past" ? (_jsx("span", { className: "cap-sr-only", children: `, ${labels.passed}` })) : null] }, step.key));
            }) }) }));
}
