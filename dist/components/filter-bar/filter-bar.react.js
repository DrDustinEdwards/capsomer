import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useId, useRef, } from "react";
import { liveSubmit, SEARCH_DELAY_MS } from "./filter-bar.js";
export { clearedHref, isFiltered, withParams } from "./filter-bar.js";
export function FilterBar(props) {
    const { label, children, count, clearHref, Form = "form", action, live = false, delay = SEARCH_DELAY_MS, applyLabel = "Apply", applyVariant = "default", clearLabel = "Clear filters", active = [], resultCount, resultsLabel = (n) => `Show ${n.toLocaleString("en-US")} ${n === 1 ? "result" : "results"}`, drawer = false, search, drawerLabel = "Filters", closeLabel = "Close", renderLink, onSubmit, className, } = props;
    const ref = useRef(null);
    const drawerId = useId();
    // Apply that names its count is the bar's main action, so it is the filled button unless told otherwise.
    const variant = applyVariant !== "default" ? applyVariant : resultCount === undefined ? undefined : "primary";
    useEffect(() => {
        const form = ref.current;
        if (!live || !form)
            return;
        return liveSubmit(form, delay);
    }, [live, delay]);
    const clear = clearHref == null ? null : renderLink ? (renderLink({ href: clearHref, className: "cap-btn", children: clearLabel })) : (_jsx("a", { className: "cap-btn", href: clearHref, children: clearLabel }));
    const fields = _jsx("div", { className: "cap-filter-bar-fields", children: children });
    const chips = active.length > 0 && (_jsxs("ul", { className: "cap-filter-bar-chips", "aria-label": "Applied filters", children: [active.map((f) => (_jsx("li", { children: renderLink ? (renderLink({
                    href: f.href,
                    className: "cap-chip",
                    children: _jsx(ChipBody, { label: f.label }),
                })) : (_jsx("a", { className: "cap-chip", href: f.href, "aria-label": `Remove filter: ${f.label}`, children: _jsx(ChipBody, { label: f.label }) })) }, f.href))), clear && active.length > 1 && _jsx("li", { children: clearAll(clearHref, renderLink) })] }));
    const actions = (_jsx(_Fragment, { children: _jsxs("div", { className: "cap-filter-bar-actions", children: [_jsx("button", { type: "submit", className: live ? "cap-sr-only" : "cap-btn", tabIndex: live ? -1 : undefined, "data-variant": live ? undefined : variant, children: resultCount === undefined ? applyLabel : resultsLabel(resultCount) }), clear] }) }));
    const status = (_jsx("p", { className: "cap-filter-bar-count", role: "status", children: count ?? "" }));
    const body = drawer ? (_jsxs(_Fragment, { children: [search && _jsx("div", { className: "cap-filter-bar-search", children: search }), _jsxs("button", { type: "button", className: "cap-btn cap-filter-bar-open", popoverTarget: drawerId, "aria-haspopup": "dialog", children: [drawerLabel, active.length > 0 && _jsx("span", { className: "cap-filter-bar-badge", children: active.length })] }), _jsxs("div", { id: drawerId, popover: "auto", className: "cap-filter-bar-drawer", role: "dialog", "aria-label": drawerLabel, children: [_jsxs("div", { className: "cap-filter-bar-drawer-head", children: [_jsx("h2", { className: "cap-filter-bar-drawer-title", children: drawerLabel }), _jsx("button", { type: "button", className: "cap-btn", popoverTarget: drawerId, popoverTargetAction: "hide", children: closeLabel })] }), fields, actions] }), chips, status] })) : (_jsxs(_Fragment, { children: [fields, actions, chips, status] }));
    const attrs = {
        method: "get",
        action,
        role: "search",
        "aria-label": label,
        className: className ? `cap-filter-bar ${className}` : "cap-filter-bar",
        "data-cap": "filter-bar",
        "data-cap-ready": "",
        "data-live": live ? "" : undefined,
        onSubmit,
    };
    if (Form === "form")
        return (_jsx("form", { ref: ref, ...attrs, children: body }));
    return (_jsx(Form, { ref: ref, ...attrs, replace: live, preventScrollReset: true, children: body }));
}
function ChipBody({ label }) {
    return (_jsxs(_Fragment, { children: [label, _jsx("svg", { viewBox: "0 0 12 12", "aria-hidden": "true", focusable: "false", children: _jsx("path", { d: "M3 3l6 6M9 3l-6 6", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round" }) })] }));
}
function clearAll(href, renderLink) {
    const text = "Clear all";
    return renderLink ? (renderLink({ href: href ?? "", className: "cap-link-btn", children: text })) : (_jsx("a", { className: "cap-link-btn", href: href ?? "", children: text }));
}
// A labeled group of choices inside a bar's fields (Status, Topic): a fieldset whose legend names it.
export function FilterGroup({ label, children }) {
    return (_jsxs("fieldset", { className: "cap-filter-group", children: [_jsx("legend", { className: "cap-filter-group-label", children: label }), _jsx("div", { className: "cap-filter-group-options", children: children })] }));
}
// One choice with how many results it would leave. A choice with none is grayed and can't be picked (kept in
// view so the list of options doesn't jump), unless it is already ticked, so it can still be cleared.
export function FilterOption(props) {
    const { name, value, label, count, checked, type = "checkbox" } = props;
    const none = count === 0 && !checked;
    return (_jsxs("label", { className: "cap-check cap-filter-option", "data-empty": none ? "" : undefined, children: [_jsx("input", { type: type, name: name, value: value, defaultChecked: checked, disabled: none }), _jsx("span", { children: label }), count !== undefined && (_jsx("span", { className: "cap-filter-option-n", children: count.toLocaleString("en-US") }))] }));
}
