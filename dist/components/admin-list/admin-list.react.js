import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Fragment, useEffect, useRef, } from "react";
import { FilterBar } from "../filter-bar/filter-bar.react.js";
import { Field, TextField } from "../field/field.react.js";
import { NativeSelect } from "../select/select-native.react.js";
import { Table } from "../table/table.react.js";
import { Pagination } from "../pagination/pagination.react.js";
import { BulkBar, useBulkSelection, } from "../bulk-bar/bulk-bar.react.js";
import { Empty } from "../empty/empty.react.js";
import { plainLink } from "../hooks/hooks.react.js";
import { clearListHref, isNarrowed, listHref, sortHref, } from "./admin-list.js";
const DEFAULT_LABELS = {
    search: "Search",
    find: (nouns) => `Find ${nouns}`,
    clearFilters: "Clear filters",
    count: (shown, all, narrowed, nouns, noun) => narrowed ? `${shown} of ${all} ${nouns}` : `${shown} ${shown === 1 ? noun : nouns}`,
    noMatch: (noun) => `No ${noun} matches.`,
    selectPage: (noun) => `Select every ${noun} on this page`,
    selectRow: (name) => `Select ${name}`,
    actions: "Actions",
    bulk: (nouns) => `Actions for the selected ${nouns}`,
    choice: (label, count) => `${label} (${count})`,
    pagination: "Pagination",
    previous: "Previous",
    next: "Next",
    bulkBar: {},
};
function ListBar({ base, spec, view, nouns, noun, labels, renderLink, Form, onNavigate, }) {
    const { state } = view;
    const filters = spec.filters ?? [];
    if (!spec.search && filters.length === 0)
        return null;
    const narrowed = isNarrowed(state, spec);
    const submit = onNavigate
        ? (event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            onNavigate(listHref(base, spec, state, {
                q: String(data.get("q") ?? "").trim(),
                filters: Object.fromEntries(filters.map((filter) => [
                    filter.key,
                    String(data.get(filter.key) ?? filter.options[0]?.value ?? ""),
                ])),
            }));
        }
        : undefined;
    return (_jsxs(FilterBar, { label: labels.find(nouns), live: Boolean(onNavigate || Form), Form: Form, action: base, onSubmit: submit, clearHref: narrowed ? clearListHref(base, spec, state) : null, clearLabel: labels.clearFilters, renderLink: renderLink, count: labels.count(view.total, view.all, state.q !== "", nouns, noun), className: "cap-admin-list-bar", children: [spec.search ? (_jsx(TextField, { name: "q", type: "search", label: labels.search, labelHidden: true, placeholder: labels.search, defaultValue: state.q, autoComplete: "off" }, state.q)) : null, filters.map((filter) => (_jsx(Field, { label: filter.label, children: _jsx(NativeSelect, { name: filter.key, size: "sm", defaultValue: state.filters[filter.key], options: filter.options.map((option) => ({
                        value: option.value,
                        label: labels.choice(option.label, view.counts[filter.key]?.[option.value] ?? 0),
                    })) }) }, filter.key))), state.sort !== spec.sort.key || state.dir !== spec.sort.dir ? (_jsxs(_Fragment, { children: [_jsx("input", { type: "hidden", name: "sort", value: state.sort }), _jsx("input", { type: "hidden", name: "dir", value: state.dir })] })) : null] }));
}
function Header({ column, state, base, spec, renderLink, }) {
    const sorted = state.sort === column.key;
    return (_jsx("th", { scope: "col", "aria-sort": sorted ? (state.dir === "asc" ? "ascending" : "descending") : undefined, "data-num": column.num ? "" : undefined, "data-drop": column.drop, children: column.sortable
            ? renderLink({
                href: sortHref(base, spec, state, column.key),
                className: "cap-table-sort",
                children: (_jsxs(_Fragment, { children: [column.header, _jsxs("svg", { width: "10", height: "12", viewBox: "0 0 10 12", "aria-hidden": "true", children: [_jsx("path", { className: "cap-table-sort-up", d: "M5 1 9 5H1z" }), _jsx("path", { className: "cap-table-sort-down", d: "M5 11 1 7h8z" })] })] })),
            })
            : column.header }));
}
export function AdminList({ base, spec, view, columns, caption, nouns, noun = nouns.replace(/s$/, ""), empty, rowName, rowAction, rowDetail, selectable, foot, bulk, renderLink = plainLink, Form, onNavigate, pending = false, sending = false, labels: custom, }) {
    const labels = { ...DEFAULT_LABELS, ...custom };
    const ticks = useBulkSelection(selectable ? view.rows.filter(selectable) : view.rows);
    // Once a bulk post has been answered the ticks have done their work.
    const clearTicks = ticks.clear;
    const was = useRef(false);
    useEffect(() => {
        if (was.current && !sending)
            clearTicks();
        was.current = sending;
    }, [sending, clearTicks]);
    if (view.all === 0)
        return _jsx(_Fragment, { children: empty });
    const { state } = view;
    const BulkForm = bulk?.Form ?? "form";
    const idField = bulk?.idField ?? "ids";
    const span = columns.length + (bulk ? 1 : 0) + (rowAction ? 1 : 0);
    return (_jsxs("div", { className: "cap-admin-list", "data-pending": pending ? "" : undefined, "aria-busy": pending ? true : undefined, children: [_jsx(ListBar, { base: base, spec: spec, view: view, nouns: nouns, noun: noun, labels: labels, renderLink: renderLink, Form: Form, onNavigate: onNavigate }), view.rows.length === 0 ? (_jsx(Empty, { kind: "no-match", title: labels.noMatch(noun), action: renderLink({
                    href: clearListHref(base, spec, state),
                    className: "cap-btn",
                    children: labels.clearFilters,
                }) })) : (_jsxs(Table, { caption: caption, captionHidden: true, reflow: true, className: "cap-admin-list-table", children: [_jsx("thead", { children: _jsxs("tr", { children: [bulk ? (_jsx("th", { scope: "col", className: "cap-admin-list-tick", children: _jsxs("label", { className: "cap-check", children: [_jsx("input", { type: "checkbox", checked: ticks.allSelected, ref: (el) => {
                                                    if (el)
                                                        el.indeterminate = ticks.someSelected;
                                                }, onChange: ticks.toggleAll }), _jsx("span", { className: "cap-sr-only", children: labels.selectPage(noun) })] }) })) : null, columns.map((column) => (_jsx(Header, { column: column, state: state, base: base, spec: spec, renderLink: renderLink }, column.key))), rowAction ? (_jsx("th", { scope: "col", className: "cap-admin-list-action", children: _jsx("span", { className: "cap-sr-only", children: labels.actions }) })) : null] }) }), _jsx("tbody", { children: view.rows.map((row) => (_jsxs(Fragment, { children: [_jsxs("tr", { "data-state": ticks.has(row.id) ? "selected" : undefined, children: [bulk ? (_jsx("td", { className: "cap-admin-list-tick", "data-label": "", children: selectable && !selectable(row) ? null : (_jsxs("label", { className: "cap-check", children: [_jsx("input", { type: "checkbox", name: idField, value: row.id, form: bulk.id, checked: ticks.has(row.id), onChange: () => ticks.toggle(row.id) }), _jsx("span", { className: "cap-sr-only", children: labels.selectRow(rowName(row)) })] })) })) : null, columns.map((column, index) => {
                                            const cell = {
                                                "data-num": column.num ? "" : undefined,
                                                "data-drop": column.drop,
                                                "data-phone": column.phone,
                                                "data-label": column.header,
                                            };
                                            return index === 0 ? (_jsx("th", { scope: "row", ...cell, children: column.cell(row) }, column.key)) : (_jsx("td", { ...cell, children: column.cell(row) }, column.key));
                                        }), rowAction ? (_jsx("td", { className: "cap-admin-list-action", "data-label": "", children: rowAction(row) })) : null] }), rowDetail?.(row) ? (_jsx("tr", { className: "cap-admin-list-detail", children: _jsx("td", { colSpan: span, children: rowDetail(row) }) })) : null] }, row.id))) }), foot ? _jsx("tfoot", { children: foot }) : null] })), _jsx(Pagination, { page: state.page, pageCount: view.pageCount, hrefFor: (n) => listHref(base, spec, state, { page: n }), total: view.total, perPage: spec.perPage, noun: nouns, label: labels.pagination, prevLabel: labels.previous, nextLabel: labels.next, renderLink: renderLink }), bulk ? (_jsxs(_Fragment, { children: [_jsx(BulkForm, { method: "post", action: bulk.action, id: bulk.id, className: "cap-sr-only", children: Object.entries(bulk.fields ?? {}).map(([name, value]) => (_jsx("input", { type: "hidden", name: name, value: value }, name))) }), _jsx(BulkBar, { items: ticks.ids.map((id) => {
                            const row = view.rows.find((r) => r.id === id);
                            return { id, label: row ? rowName(row) : id };
                        }), actions: bulk.actions, onClear: ticks.clear, total: view.rows.length, onSelectAll: ticks.toggleAll, form: bulk.id, label: labels.bulk(nouns), labels: labels.bulkBar, children: bulk.choice })] })) : null] }));
}
