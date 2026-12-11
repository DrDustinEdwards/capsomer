import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Children } from "react";
import { markup } from "../trusted-html/trusted-html.js";
import { plainLink } from "../hooks/hooks.react.js";
import { Glyph } from "../status/status.react.js";
import { tileAttributes } from "./stat-tile-columns.js";
export function StatTile(props) {
    const { label, tone, word, chart, chartSummary, chartTable, href, onClick, renderLink = plainLink, } = props;
    const nodata = props.tone === "nodata";
    const hasChart = Boolean(chart) && !nodata;
    // The figure, its label and its word on one line, the detail beneath (the Portal's compact
    // tile). The figure comes first in the DOM, so the name reads "6 of 6 Sites up All up".
    const body = props.tone === "nodata" ? (_jsxs(_Fragment, { children: [_jsxs("span", { className: "cap-tile-line", children: [_jsxs("span", { className: "cap-tile-figure", children: [_jsx(Glyph, { name: "nodata" }), "No data"] }), _jsx("span", { className: "cap-tile-label", children: label })] }), _jsx("span", { className: "cap-tile-detail", children: props.reason })] })) : (_jsxs(_Fragment, { children: [_jsxs("span", { className: "cap-tile-line", children: [_jsxs("span", { className: "cap-tile-figure", children: [props.figure, props.unit ? (_jsxs(_Fragment, { children: [" ", _jsx("small", { children: props.unit })] })) : null] }), _jsx("span", { className: "cap-tile-label", children: label }), word ? (_jsxs("span", { className: "cap-tile-word", children: [props.tone === "warn" || props.tone === "crit" ? _jsx(Glyph, { name: props.tone }) : null, word] })) : null] }), props.detail ? _jsx("span", { className: "cap-tile-detail", children: props.detail }) : null, chart ? (_jsx("span", { className: "cap-tile-chart", ...(chartSummary ? { role: "img", "aria-label": chartSummary } : {}), dangerouslySetInnerHTML: markup(chart) })) : null] }));
    const tile = href !== undefined ? (renderLink({ href, className: "cap-tile", "data-tone": tone, children: body })) : (_jsx("button", { type: "button", className: "cap-tile", "data-tone": tone, onClick: onClick, children: body }));
    if (hasChart && chartTable) {
        return (_jsxs("div", { className: "cap-data", children: [tile, _jsx("div", { dangerouslySetInnerHTML: markup(chartTable) })] }));
    }
    return tile;
}
export function StaticStatTile(props) {
    const { label, icon, delta, detail, size, tone, figureFirst = false } = props;
    const nodata = props.tone === "nodata";
    const name = (_jsxs("p", { className: "cap-tile-label", children: [icon ? (_jsx("span", { className: "cap-tile-icon", "aria-hidden": "true", children: icon })) : null, label] }));
    return (_jsxs("div", { className: "cap-tile", "data-variant": "static", "data-tone": tone, "data-size": size, children: [figureFirst ? null : name, _jsxs("p", { className: "cap-tile-line", children: [props.tone === "nodata" ? (_jsxs("span", { className: "cap-tile-figure", children: [_jsx(Glyph, { name: "nodata" }), "No data"] })) : (_jsxs("span", { className: "cap-tile-figure", children: [props.figure, props.unit ? (_jsxs(_Fragment, { children: [" ", _jsx("small", { children: props.unit })] })) : null] })), delta && !nodata ? _jsxs(_Fragment, { children: [" ", delta] }) : null] }), figureFirst ? name : null, props.tone === "nodata" ? (_jsx("p", { className: "cap-tile-detail", children: props.reason })) : detail ? (_jsx("p", { className: "cap-tile-detail", children: detail })) : null] }));
}
export function StatTiles({ label, layout, widest = 6, children }) {
    const tiles = Children.toArray(children);
    return (_jsx("div", { className: "cap-tiles", "data-layout": layout, ...(layout === "balanced" ? tileAttributes(tiles.length, widest) : undefined), children: _jsx("ul", { className: "cap-tiles-list", "aria-label": label, children: tiles.map((child, i) => (_jsx("li", { children: child }, i))) }) }));
}
