---
name: admin-list
title: Admin list
summary: A whole admin list: search, filters, sorting, paging and bulk actions, all in the address.
group: pattern
parts: [css, behavior, react]
tool: native + own JavaScript
states: [default, sorted, filtered, searched, nothing matches, nothing yet, ticked rows with the bulk bar, row actions and detail rows, table foot, a short fixed table, loading, Title Case labels, phone width]
added: 0.173.0
source: txasm's admin list (app/components/list-view.tsx, app/lib/list-query.ts, app/styles/admin-lists.css)
replaces:
  - 'function queryList\b'
  - 'export function AdminList\b'
  - 'className="admin-table"'
---

# Admin list

## Usage

```html
<!-- Import capsomer/admin-list.css with table, filter-bar, pagination, bulk-bar, field, select and empty. The list composes their markup. -->
<div class="cap-admin-list">
  <form class="cap-filter-bar cap-admin-list-bar" role="search" aria-label="Find registrations" method="get">[search box, filters, Apply, Clear filters, count]</form>
  <div class="cap-table-wrap cap-admin-list-table" data-reflow role="region" tabindex="0" aria-labelledby="regs-caption">
    <table class="cap-table">
      <caption id="regs-caption" class="cap-sr-only">Registrations</caption>
      <thead>
        <tr>
          <th scope="col" class="cap-admin-list-tick"><label class="cap-check"><input type="checkbox" /><span class="cap-sr-only">Select every registration on this page</span></label></th>
          <th scope="col" aria-sort="ascending"><a class="cap-table-sort" href="?sort=name&amp;dir=desc">Name[glyph]</a></th>
          <th scope="col" class="cap-admin-list-action"><span class="cap-sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="cap-admin-list-tick" data-label=""><label class="cap-check"><input type="checkbox" name="ids" value="r-1" form="bulk" /><span class="cap-sr-only">Select Ada Rivera</span></label></td>
          <th scope="row" data-label="Name"><a href="/registrations/r-1">Ada Rivera</a></th>
          <td class="cap-admin-list-action" data-label="">[the row's action]</td>
        </tr>
        <tr class="cap-admin-list-detail"><td colspan="3">[a second line under the row]</td></tr>
      </tbody>
    </table>
  </div>
  [pagination]
  [the bulk bar]
</div>
```

```ts
// capsomer/behavior/admin-list: the address half, with no framework. Run it in the loader.
import { queryList, readListState, type ListSpec } from "capsomer/behavior/admin-list";

const spec: ListSpec<Row> = {
  search: (row) => `${row.name} ${row.email}`,
  filters: [{ key: "show", label: "Show", options: [
    { value: "all", label: "Everyone", test: () => true },
    { value: "unpaid", label: "Balance due", test: (row) => row.balance > 0 },
  ] }],
  sorts: { name: (row) => row.name, balance: (row) => row.balance },
  sort: { key: "name", dir: "asc" },
  perPage: 25,
};
const view = queryList(rows, new URL(request.url), spec); // or a URLSearchParams
// A list paged in SQL states the same spec and reads the address with readListState(url, spec).
```

```tsx
import { AdminList } from "capsomer/react/admin-list";
<AdminList base="/registrations" spec={spec} view={view} nouns="registrations" caption="Registrations"
  columns={[{ key: "name", header: "Name", sortable: true, phone: "status", cell: (r) => <a href={`/registrations/${r.id}`}>{r.name}</a> },
            { key: "balance", header: "Balance", num: true, sortable: true, phone: "key", cell: (r) => r.balanceText }]}
  rowName={(r) => r.name} empty={<Empty kind="nothing-yet" title="Nobody has registered yet." />}
  bulk={{ id: "bulk", action: "/registrations", actions: [{ id: "checkin", label: "Check in", submit: true }] }}
  renderLink={routerRenderLink} Form={Form} onNavigate={(href) => navigate(href, { replace: true })} />
```

```tsx
<AdminList labels={{ search: "Search Registrations", clearFilters: "Clear Filters", choice: (label, n) => `${label} (${n})`, bulkBar: { clearSelection: "Clear Selection" } }} … />
```

## Accessibility

| Key | Does |
| --- | --- |
| Tab | The search box, each filter, Apply (when shown) and Clear filters, the table region, each sortable header, each row's link and action, the pager, then the bulk bar once rows are ticked |
| Enter in the search box | Applies the search; with `onNavigate` it also applies as you type |
| Enter on a sortable header | Sorts by that column, ascending first, then toggling; the address changes |
| Space on a row's checkbox | Ticks or clears the row; the bulk bar's count follows |
| Space on the header checkbox | Ticks or clears every row on the page |
| Esc, in the bulk bar | Clears the ticks and returns focus to the list |

- The filter bar is a `search` landmark named "Find" and the plural noun; its count line is a polite status. The table is a labeled, focusable region with a hidden caption, and exactly one header carries `aria-sort`.
- Sorting, filtering, searching and paging are plain links and a GET form, so each works with no script and each state has its own address.
- Each checkbox is in a `cap-check` label named for its row ("Select Ada Rivera"), so the whole label is the 44 px touch target; the header's names the page of rows.
- Below 640 px each row is a card of two lines: the name and its one status, then its one figure and its action. The headers are then hidden, so sorting is the desktop table's.
- While the next rows load the list is `aria-busy` and a bar runs along the table; the rows keep their color and their place. Names are never conveyed by color alone; forced colors keep the table's own borders.
