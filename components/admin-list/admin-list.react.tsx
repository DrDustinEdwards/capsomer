import {
  Fragment,
  useEffect,
  useRef,
  type ComponentProps,
  type ComponentType,
  type FormEvent,
  type ReactNode,
} from "react";
import { FilterBar } from "../filter-bar/filter-bar.react.tsx";
import { Field, TextField } from "../field/field.react.tsx";
import { NativeSelect } from "../select/select-native.react.tsx";
import { Table } from "../table/table.react.tsx";
import { Pagination, type PageLinkProps } from "../pagination/pagination.react.tsx";
import {
  BulkBar,
  useBulkSelection,
  type BulkBarAction,
  type BulkBarLabels,
} from "../bulk-bar/bulk-bar.react.tsx";
import { Empty } from "../empty/empty.react.tsx";
import { plainLink } from "../hooks/hooks.react.tsx";
import {
  clearListHref,
  isNarrowed,
  listHref,
  sortHref,
  type ListShape,
  type ListState,
} from "./admin-list.ts";

// One admin list: the search and filter bar, a table (real columns, the first the row's name; sortable headers; a
// card per row on a phone), the ticks and bulk bar when given, the page links, and the three states a list has:
// nothing yet (a sentence and the one action that fixes it), nothing matching (with Clear filters) and loading (the
// table shows a bar while the next rows arrive). The address is the list's whole state (admin-list.ts), and every control is
// a link or a GET form, so it works with no script; hand it `onNavigate` and a link renderer and it also searches as
// you type without reloading the page.

// What the list needs of what queryList returns.
export interface AdminListView<T> {
  state: ListState;
  counts: Record<string, Record<string, number>>;
  total: number;
  all: number;
  pageCount: number;
  rows: readonly T[];
}

export interface AdminListColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  // Right-aligned, in tabular figures: money and counts.
  num?: boolean;
  // The column can be sorted: its key is one of the list's `sorts`.
  sortable?: boolean;
  // Left out of a narrow table (1 first, then 2).
  drop?: 1 | 2;
  // What a phone keeps of the row, which is two lines: the name (the first column) and the one `status` cell on the
  // first line, the one `key` figure and the row's action on the second. Every other column is left out.
  phone?: "status" | "key";
}

// The list's own visible words. Any you leave out keep these defaults; the ones that carry a count or a name are
// functions, so a site's language puts it where it reads best.
export interface AdminListLabels {
  // The search box's name and placeholder.
  search: string;
  // The filter bar's name for a screen reader.
  find: (nouns: string) => string;
  clearFilters: string;
  // The count line under the bar.
  count: (shown: number, all: number, narrowed: boolean, nouns: string, noun: string) => string;
  // The title of the nothing-matching state.
  noMatch: (noun: string) => string;
  // The header checkbox's name.
  selectPage: (noun: string) => string;
  // A row checkbox's name.
  selectRow: (name: string) => string;
  // The action column's heading, read by a screen reader only.
  actions: string;
  // The bulk bar's name.
  bulk: (nouns: string) => string;
  // A filter choice with how many rows it would show.
  choice: (label: string, count: number) => string;
  pagination: string;
  previous: string;
  next: string;
  // The bulk bar's own words (BulkBar's labels).
  bulkBar: Partial<BulkBarLabels>;
}

const DEFAULT_LABELS: AdminListLabels = {
  search: "Search",
  find: (nouns) => `Find ${nouns}`,
  clearFilters: "Clear filters",
  count: (shown, all, narrowed, nouns, noun) =>
    narrowed ? `${shown} of ${all} ${nouns}` : `${shown} ${shown === 1 ? noun : nouns}`,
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

export type ListLinkProps = PageLinkProps;
type RenderLink = (props: ListLinkProps) => ReactNode;

// The element a framework's own Form is passed as (React Router's Form), so a post or a search stays in the app.
type PostForm = ComponentType<{
  method?: "post";
  action?: string;
  id?: string;
  className?: string;
  children?: ReactNode;
}>;

export interface AdminListBulk {
  // The bulk form's id: each row's checkbox belongs to it (`form`).
  id: string;
  // Where the form posts.
  action: string;
  // The name the ticked ids are posted under; "ids" unless the action reads another.
  idField?: string;
  // A choice made for every ticked row (a reviewer), shown in the bar; give its control `form={id}`.
  choice?: ReactNode;
  actions: readonly BulkBarAction[];
  // Hidden fields the bulk form posts besides the ticked ids.
  fields?: Record<string, string>;
  // The app's own Form component for the post; left out, a plain form.
  Form?: PostForm;
}

export interface AdminListProps<T extends { id: string }> {
  // The list's path, without its query: the addresses the list writes are this plus ?q=&sort=&page=.
  base: string;
  spec: ListShape;
  view: AdminListView<T>;
  columns: readonly AdminListColumn<T>[];
  // The table's name for a screen reader, such as "Registrations".
  caption: string;
  // Plural, lower case: "registrations". The singular is `noun`, else the plural without its last "s".
  nouns: string;
  noun?: string;
  // What shows when the list has no rows at all.
  empty: ReactNode;
  // A row's name, for the checkbox's label and the bulk bar's count.
  rowName: (row: T) => string;
  // The row's one visible action, and its menu of the rest.
  rowAction?: (row: T) => ReactNode;
  // A second line under a row that has something to show (an open form), spanning the table.
  rowDetail?: (row: T) => ReactNode;
  // Whether a row can be ticked; a row that cannot has no box.
  selectable?: (row: T) => boolean;
  // Rows of a table foot (totals), each as many cells as the columns.
  foot?: ReactNode;
  bulk?: AdminListBulk;
  // How a link is drawn: the sort headers, the pager and Clear filters (React Router: routerRenderLink).
  renderLink?: RenderLink;
  // The app's own Form for the search and filters (React Router's Form); left out, a plain GET form.
  Form?: ComponentProps<typeof FilterBar>["Form"];
  // Go to a list address without a page load. Given, the bar searches as you type and the address carries only
  // what differs from the list's defaults; left out, the bar has an Apply button and the browser loads the page.
  onNavigate?: (href: string) => void;
  // The next rows are loading: the table shows a bar.
  pending?: boolean;
  // A bulk post is in flight; when it ends the ticks have done their work and clear.
  sending?: boolean;
  labels?: Partial<AdminListLabels>;
}

function ListBar<T>({
  base,
  spec,
  view,
  nouns,
  noun,
  labels,
  renderLink,
  Form,
  onNavigate,
}: Pick<AdminListProps<never>, "base" | "spec" | "Form" | "onNavigate"> & {
  view: AdminListView<T>;
  nouns: string;
  noun: string;
  labels: AdminListLabels;
  renderLink: RenderLink;
}) {
  const { state } = view;
  const filters = spec.filters ?? [];
  if (!spec.search && filters.length === 0) return null;
  const narrowed = isNarrowed(state, spec);
  const submit = onNavigate
    ? (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        onNavigate(
          listHref(base, spec, state, {
            q: String(data.get("q") ?? "").trim(),
            filters: Object.fromEntries(
              filters.map((filter) => [
                filter.key,
                String(data.get(filter.key) ?? filter.options[0]?.value ?? ""),
              ]),
            ),
          }),
        );
      }
    : undefined;
  return (
    <FilterBar
      label={labels.find(nouns)}
      live={Boolean(onNavigate || Form)}
      Form={Form}
      action={base}
      onSubmit={submit}
      clearHref={narrowed ? clearListHref(base, spec, state) : null}
      clearLabel={labels.clearFilters}
      renderLink={renderLink}
      count={labels.count(view.total, view.all, state.q !== "", nouns, noun)}
      className="cap-admin-list-bar"
    >
      {spec.search ? (
        <TextField
          name="q"
          type="search"
          label={labels.search}
          labelHidden
          placeholder={labels.search}
          defaultValue={state.q}
          key={state.q}
          autoComplete="off"
        />
      ) : null}
      {filters.map((filter) => (
        <Field key={filter.key} label={filter.label}>
          <NativeSelect
            name={filter.key}
            size="sm"
            defaultValue={state.filters[filter.key]}
            options={filter.options.map((option) => ({
              value: option.value,
              label: labels.choice(option.label, view.counts[filter.key]?.[option.value] ?? 0),
            }))}
          />
        </Field>
      ))}
      {state.sort !== spec.sort.key || state.dir !== spec.sort.dir ? (
        <>
          <input type="hidden" name="sort" value={state.sort} />
          <input type="hidden" name="dir" value={state.dir} />
        </>
      ) : null}
    </FilterBar>
  );
}

function Header<T>({
  column,
  state,
  base,
  spec,
  renderLink,
}: {
  column: AdminListColumn<T>;
  state: ListState;
  base: string;
  spec: ListShape;
  renderLink: RenderLink;
}) {
  const sorted = state.sort === column.key;
  return (
    <th
      scope="col"
      aria-sort={sorted ? (state.dir === "asc" ? "ascending" : "descending") : undefined}
      data-num={column.num ? "" : undefined}
      data-drop={column.drop}
    >
      {column.sortable
        ? renderLink({
            href: sortHref(base, spec, state, column.key),
            className: "cap-table-sort",
            children: (
              <>
                {column.header}
                <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true">
                  <path className="cap-table-sort-up" d="M5 1 9 5H1z" />
                  <path className="cap-table-sort-down" d="M5 11 1 7h8z" />
                </svg>
              </>
            ),
          })
        : column.header}
    </th>
  );
}

export function AdminList<T extends { id: string }>({
  base,
  spec,
  view,
  columns,
  caption,
  nouns,
  noun = nouns.replace(/s$/, ""),
  empty,
  rowName,
  rowAction,
  rowDetail,
  selectable,
  foot,
  bulk,
  renderLink = plainLink as RenderLink,
  Form,
  onNavigate,
  pending = false,
  sending = false,
  labels: custom,
}: AdminListProps<T>) {
  const labels = { ...DEFAULT_LABELS, ...custom };
  const ticks = useBulkSelection(selectable ? view.rows.filter(selectable) : view.rows);
  // Once a bulk post has been answered the ticks have done their work.
  const clearTicks = ticks.clear;
  const was = useRef(false);
  useEffect(() => {
    if (was.current && !sending) clearTicks();
    was.current = sending;
  }, [sending, clearTicks]);
  if (view.all === 0) return <>{empty}</>;
  const { state } = view;
  const BulkForm: PostForm | "form" = bulk?.Form ?? "form";
  const idField = bulk?.idField ?? "ids";
  const span = columns.length + (bulk ? 1 : 0) + (rowAction ? 1 : 0);
  return (
    <div
      className="cap-admin-list"
      data-pending={pending ? "" : undefined}
      aria-busy={pending ? true : undefined}
    >
      <ListBar
        base={base}
        spec={spec}
        view={view}
        nouns={nouns}
        noun={noun}
        labels={labels}
        renderLink={renderLink}
        Form={Form}
        onNavigate={onNavigate}
      />
      {view.rows.length === 0 ? (
        <Empty
          kind="no-match"
          title={labels.noMatch(noun)}
          action={renderLink({
            href: clearListHref(base, spec, state),
            className: "cap-btn",
            children: labels.clearFilters,
          })}
        />
      ) : (
        <Table caption={caption} captionHidden reflow className="cap-admin-list-table">
          <thead>
            <tr>
              {bulk ? (
                <th scope="col" className="cap-admin-list-tick">
                  <label className="cap-check">
                    <input
                      type="checkbox"
                      checked={ticks.allSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = ticks.someSelected;
                      }}
                      onChange={ticks.toggleAll}
                    />
                    <span className="cap-sr-only">{labels.selectPage(noun)}</span>
                  </label>
                </th>
              ) : null}
              {columns.map((column) => (
                <Header
                  key={column.key}
                  column={column}
                  state={state}
                  base={base}
                  spec={spec}
                  renderLink={renderLink}
                />
              ))}
              {rowAction ? (
                <th scope="col" className="cap-admin-list-action">
                  <span className="cap-sr-only">{labels.actions}</span>
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {view.rows.map((row) => (
              <Fragment key={row.id}>
                <tr data-state={ticks.has(row.id) ? "selected" : undefined}>
                  {bulk ? (
                    <td className="cap-admin-list-tick" data-label="">
                      {selectable && !selectable(row) ? null : (
                        <label className="cap-check">
                          <input
                            type="checkbox"
                            name={idField}
                            value={row.id}
                            form={bulk.id}
                            checked={ticks.has(row.id)}
                            onChange={() => ticks.toggle(row.id)}
                          />
                          <span className="cap-sr-only">{labels.selectRow(rowName(row))}</span>
                        </label>
                      )}
                    </td>
                  ) : null}
                  {columns.map((column, index) => {
                    const cell = {
                      "data-num": column.num ? "" : undefined,
                      "data-drop": column.drop,
                      "data-phone": column.phone,
                      "data-label": column.header,
                    };
                    return index === 0 ? (
                      <th key={column.key} scope="row" {...cell}>
                        {column.cell(row)}
                      </th>
                    ) : (
                      <td key={column.key} {...cell}>
                        {column.cell(row)}
                      </td>
                    );
                  })}
                  {rowAction ? (
                    <td className="cap-admin-list-action" data-label="">
                      {rowAction(row)}
                    </td>
                  ) : null}
                </tr>
                {rowDetail?.(row) ? (
                  <tr className="cap-admin-list-detail">
                    <td colSpan={span}>{rowDetail(row)}</td>
                  </tr>
                ) : null}
              </Fragment>
            ))}
          </tbody>
          {foot ? <tfoot>{foot}</tfoot> : null}
        </Table>
      )}
      <Pagination
        page={state.page}
        pageCount={view.pageCount}
        hrefFor={(n) => listHref(base, spec, state, { page: n })}
        total={view.total}
        perPage={spec.perPage}
        noun={nouns}
        label={labels.pagination}
        prevLabel={labels.previous}
        nextLabel={labels.next}
        renderLink={renderLink}
      />
      {bulk ? (
        <>
          <BulkForm method="post" action={bulk.action} id={bulk.id} className="cap-sr-only">
            {Object.entries(bulk.fields ?? {}).map(([name, value]) => (
              <input key={name} type="hidden" name={name} value={value} />
            ))}
          </BulkForm>
          <BulkBar
            items={ticks.ids.map((id) => {
              const row = view.rows.find((r) => r.id === id);
              return { id, label: row ? rowName(row) : id };
            })}
            actions={bulk.actions}
            onClear={ticks.clear}
            total={view.rows.length}
            onSelectAll={ticks.toggleAll}
            form={bulk.id}
            label={labels.bulk(nouns)}
            labels={labels.bulkBar}
          >
            {bulk.choice}
          </BulkBar>
        </>
      ) : null}
    </div>
  );
}
