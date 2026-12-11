// Mounts the admin list specimens. Every element with data-mount="<state>" gets that state. The specimens keep the
// list's address in memory (a real page keeps it in the URL), so the states page does not leave itself.
import { StrictMode, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Empty } from "../empty/empty.react.tsx";
import { AdminList, type AdminListColumn, type AdminListProps } from "./admin-list.react.tsx";
import { PLAIN_SPEC, plainView, queryList, type ListSpec } from "./admin-list.ts";

interface Row {
  id: string;
  name: string;
  email: string;
  category: string;
  status: "paid" | "due" | "refund";
  cents: number;
}

const ROWS: Row[] = [
  ["Ada Rivera", "ada@example.org", "Faculty", "paid", 22000],
  ["Ben Okafor", "ben@example.org", "Student", "due", 8500],
  ["Chen Wei", "chen@example.org", "Postdoc", "paid", 12000],
  ["Dana Whitfield", "dana@example.org", "Student", "paid", 8500],
  ["Eli Moreno", "eli@example.org", "Faculty", "due", 22000],
  ["Farah Haddad", "farah@example.org", "Student", "refund", 0],
  ["Grace Lindqvist", "grace@example.org", "Postdoc", "paid", 12000],
  ["Hiro Tanaka", "hiro@example.org", "Student", "due", 8500],
  ["Imani Brooks", "imani@example.org", "Faculty", "paid", 22000],
  ["Jonas Weber", "jonas@example.org", "Student", "paid", 8500],
  ["Kira Novak", "kira@example.org", "Postdoc", "due", 12000],
  ["Luis Ortega", "luis@example.org", "Student", "paid", 8500],
  ["Mara Singh", "mara@example.org", "Faculty", "paid", 22000],
  ["Noor Aziz", "noor@example.org", "Student", "due", 8500],
].map(([name, email, category, status, cents], i) => ({
  id: `r-${i + 1}`,
  name: String(name),
  email: String(email),
  category: String(category),
  status: status as Row["status"],
  cents: Number(cents),
}));

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const STATUS_TEXT = { paid: "Paid", due: "Balance due", refund: "Refund due" } as const;
const TONE = { paid: "ok", due: "warn", refund: "crit" } as const;

const spec: ListSpec<Row> = {
  search: (row) => `${row.name} ${row.email} ${row.category}`,
  filters: [
    {
      key: "show",
      label: "Show",
      options: [
        { value: "all", label: "Everyone", test: () => true },
        { value: "due", label: "Balance due", test: (row) => row.status === "due" },
        { value: "refund", label: "Refund due", test: (row) => row.status === "refund" },
      ],
    },
  ],
  sorts: { name: (row) => row.name, category: (row) => row.category, owed: (row) => row.cents },
  sort: { key: "name", dir: "asc" },
  perPage: 6,
};

const columns: AdminListColumn<Row>[] = [
  {
    key: "name",
    header: "Name",
    sortable: true,
    cell: (row) => (
      <>
        <a href="#open">{row.name}</a>
        <span className="sample-sub">{row.email}</span>
      </>
    ),
  },
  { key: "category", header: "Category", sortable: true, drop: 1, cell: (row) => row.category },
  {
    key: "status",
    header: "Status",
    phone: "status",
    cell: (row) => (
      <span className="cap-status" data-tone={TONE[row.status]}>
        {STATUS_TEXT[row.status]}
      </span>
    ),
  },
  {
    key: "owed",
    header: "Fee",
    num: true,
    sortable: true,
    phone: "key",
    cell: (row) => money(row.cents),
  },
];

const rowAction = (row: Row) => (
  <button type="button" className="cap-btn" data-size="sm" data-variant="quiet">
    {`Open ${row.name.split(" ")[0]}`}
  </button>
);

// The list with its address in memory: links and the form change it, nothing leaves the page.
function Live({
  start = "",
  rows = ROWS,
  ...rest
}: { start?: string; rows?: Row[] } & Partial<AdminListProps<Row>>) {
  const [search, setSearch] = useState(start);
  const go = (href: string) => setSearch(href.replace(/^\?/, ""));
  const view = queryList(rows, new URLSearchParams(search), spec);
  return (
    <AdminList
      base=""
      spec={spec}
      view={view}
      columns={columns}
      caption="Registrations"
      nouns="registrations"
      rowName={(row) => row.name}
      rowAction={rowAction}
      empty={<Empty kind="nothing-yet" title="Nobody has registered yet." />}
      onNavigate={go}
      renderLink={({ href, children, ...props }) => (
        <a
          {...props}
          href={href || "?"}
          onClick={(event) => {
            event.preventDefault();
            go(href);
          }}
        >
          {children}
        </a>
      )}
      {...rest}
    />
  );
}

function Bulk() {
  const [said, setSaid] = useState("");
  return (
    <>
      <Live
        bulk={{
          id: "sample-bulk",
          action: "#",
          actions: [
            {
              id: "export",
              label: "Export selected",
              handOff: (items) => setSaid(`Exported ${items.length} of them.`),
            },
          ],
        }}
      />
      <p className="sample-said" role="status">
        {said}
      </p>
    </>
  );
}

const SPECIMENS: Record<string, () => ReactNode> = {
  default: () => <Live />,
  bulk: () => <Bulk />,
  detail: () => (
    <Live
      rowDetail={(row) =>
        row.id === "r-2" ? (
          <div className="sample-detail">
            <span>Record a payment for Ben Okafor</span>
            <button type="button" className="cap-btn" data-size="sm">
              Record payment
            </button>
          </div>
        ) : null
      }
      foot={
        <tr>
          <th scope="row">Total</th>
          <td />
          <td />
          <td data-num="">{money(ROWS.reduce((sum, row) => sum + row.cents, 0))}</td>
          <td />
        </tr>
      }
    />
  ),
  "no-match": () => <Live start="q=zzz" />,
  empty: () => <Live rows={[]} />,
  plain: () => (
    <AdminList
      base=""
      spec={PLAIN_SPEC}
      view={plainView(ROWS.slice(0, 3))}
      columns={columns.map((c) => ({ ...c, sortable: false }))}
      caption="Judges"
      nouns="judges"
      rowName={(row) => row.name}
      empty={null}
    />
  ),
  pending: () => <Live pending />,
  labels: () => (
    <Live
      start="q=zzz"
      labels={{
        search: "Search Registrations",
        clearFilters: "Clear Filters",
        noMatch: (noun) => `No ${noun} Matches.`,
      }}
    />
  ),
  phone: () => (
    <Live
      bulk={{
        id: "sample-phone-bulk",
        action: "#",
        actions: [{ id: "export", label: "Export selected", handOff: () => undefined }],
      }}
    />
  ),
};

for (const el of Array.from(document.querySelectorAll<HTMLElement>("[data-mount]"))) {
  const render = SPECIMENS[el.dataset.mount ?? ""];
  if (render) createRoot(el).render(<StrictMode>{render()}</StrictMode>);
}
