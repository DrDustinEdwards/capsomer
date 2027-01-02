import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId } from "react";
import { Row, RowList } from "../row-list/row-list.react.js";
import { fileMeta } from "../generated-file/generated-file.js";
import { plainLink } from "../hooks/hooks.react.js";
export function DocumentList({ docs, labelledBy, label, empty = "Nothing here.", renderLink = plainLink, }) {
    if (docs.length === 0)
        return _jsx("p", { className: "cap-archive-empty", children: empty });
    return (_jsx(RowList, { labelledBy: labelledBy, label: label, children: docs.map((d) => (_jsx(Row, { title: d.title, href: d.href, detail: d.detail, meta: d.meta, renderLink: renderLink }, d.key))) }));
}
export function DocumentArchive({ groups, level = 2, renderLink = plainLink, }) {
    const base = useId();
    const H = `h${level}`;
    return (_jsx("div", { className: "cap-archive", children: groups.map((g) => {
            const id = `${base}-${g.id}`;
            return (_jsxs("section", { className: "cap-archive-group", children: [_jsxs("div", { className: "cap-archive-head", children: [_jsx(H, { id: id, className: "cap-archive-title", children: g.title }), g.href
                                ? renderLink({
                                    href: g.href,
                                    className: "cap-archive-more",
                                    children: g.more ?? `All of ${g.title.toLowerCase()}`,
                                })
                                : null] }), _jsx(DocumentList, { docs: g.docs, labelledBy: id, empty: g.empty, renderLink: renderLink })] }, g.id));
        }) }));
}
export function DocumentViewer({ title, level = 1, before, download, open, children, prev = null, next = null, collection, prevLabel = "Previous", nextLabel = "Next", renderLink = plainLink, }) {
    const H = `h${level}`;
    const format = download?.format ?? "PDF";
    return (_jsxs("article", { className: "cap-docview", children: [_jsxs("header", { className: "cap-docview-head", children: [before, _jsx(H, { className: "cap-docview-title", children: title }), _jsxs("div", { className: "cap-docview-actions", children: [download && (_jsxs("p", { className: "cap-docview-download", children: [_jsx("a", { href: download.href, className: "cap-btn", "data-variant": "primary", download: true, children: download.label ?? `Download the ${format}` }), " ", open ? (_jsxs(_Fragment, { children: [_jsx("a", { href: open.href, className: "cap-btn", children: open.label ?? `Open the ${format}` }), " "] })) : null, _jsx("span", { className: "cap-link-meta", children: fileMeta(format, download.bytes ?? null) })] })), prev || next ? (_jsxs("nav", { className: "cap-docview-pager", "aria-label": `More in ${collection}`, children: [prev
                                        ? renderLink({
                                            href: prev.href,
                                            className: "cap-btn",
                                            rel: "prev",
                                            children: (_jsxs(_Fragment, { children: [_jsx("span", { "aria-hidden": "true", children: prevLabel }), _jsxs("span", { className: "cap-sr-only", children: [prevLabel, ": ", prev.title] })] })),
                                        })
                                        : null, next
                                        ? renderLink({
                                            href: next.href,
                                            className: "cap-btn",
                                            rel: "next",
                                            children: (_jsxs(_Fragment, { children: [_jsx("span", { "aria-hidden": "true", children: nextLabel }), _jsxs("span", { className: "cap-sr-only", children: [nextLabel, ": ", next.title] })] })),
                                        })
                                        : null] })) : null] })] }), children != null && _jsx("div", { className: "cap-docview-body", children: children })] }));
}
