import {
  useEffect,
  useId,
  useRef,
  type ComponentType,
  type FormEvent,
  type ReactNode,
  type Ref,
} from "react";
import { liveSubmit, SEARCH_DELAY_MS } from "./filter-bar.ts";

export { clearedHref, isFiltered, withParams, type Params } from "./filter-bar.ts";

// One applied filter: its words ("Status: Open") and the address with only it removed.
export interface ActiveFilter {
  label: string;
  href: string;
}

// A list's filters in the address: a GET form named as a search landmark. With no script Apply sends it; `live` applies as you type and hides Apply.

// Only the props FilterBar passes, so React Router's Form (whose method and encType are unions)
// fits without a cast.
type FormLike = ComponentType<{
  method?: "get";
  action?: string;
  role?: string;
  "aria-label"?: string;
  className?: string;
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
  ref?: Ref<HTMLFormElement>;
  replace?: boolean;
  preventScrollReset?: boolean;
  children?: ReactNode;
}>;

export interface FilterBarProps {
  label: string;
  children: ReactNode;
  // The count line ("Showing 12 of 40 payments", countText from capsomer/content) or null.
  count?: ReactNode;
  clearHref?: string | null;
  Form?: FormLike | "form";
  action?: string;
  live?: boolean;
  delay?: number;
  applyLabel?: string;
  // The filters now applied, each a link that removes just it. They sit under the bar with a Clear all at the end.
  active?: readonly ActiveFilter[];
  // How many results Apply would show: the button reads "Show 12 results" (resultsLabel), not just "Apply".
  resultCount?: number;
  resultsLabel?: (n: number) => string;
  // Phone layout: `search` stays in the bar and `children` (the filters) go in a drawer that slides in from the
  // side, opened by "Filters (2)". It overlays the page, so the list never moves. Wide, everything stays in the row.
  drawer?: boolean;
  search?: ReactNode;
  drawerLabel?: string;
  closeLabel?: string;
  // "primary" when Apply is the view's main action (a search page); the default button otherwise.
  applyVariant?: "default" | "primary";
  clearLabel?: string;
  renderLink?: (props: { href: string; className: string; children: ReactNode }) => ReactNode;
  // For an app whose router is not React Router (a wouter SPA): handle the submit yourself, read
  // the fields with `new FormData(e.currentTarget)` and navigate. Call e.preventDefault().
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
  className?: string;
}

export function FilterBar(props: FilterBarProps) {
  const {
    label,
    children,
    count,
    clearHref,
    Form = "form",
    action,
    live = false,
    delay = SEARCH_DELAY_MS,
    applyLabel = "Apply",
    applyVariant = "default",
    clearLabel = "Clear filters",
    active = [],
    resultCount,
    resultsLabel = (n) => `Show ${n.toLocaleString("en-US")} ${n === 1 ? "result" : "results"}`,
    drawer = false,
    search,
    drawerLabel = "Filters",
    closeLabel = "Close",
    renderLink,
    onSubmit,
    className,
  } = props;
  const ref = useRef<HTMLFormElement>(null);
  const drawerId = useId();
  // Apply that names its count is the bar's main action, so it is the filled button unless told otherwise.
  const variant =
    applyVariant !== "default" ? applyVariant : resultCount === undefined ? undefined : "primary";
  useEffect(() => {
    const form = ref.current;
    if (!live || !form) return;
    return liveSubmit(form, delay);
  }, [live, delay]);
  const clear =
    clearHref == null ? null : renderLink ? (
      renderLink({ href: clearHref, className: "cap-btn", children: clearLabel })
    ) : (
      <a className="cap-btn" href={clearHref}>
        {clearLabel}
      </a>
    );
  const fields = <div className="cap-filter-bar-fields">{children}</div>;
  const chips = active.length > 0 && (
    <ul className="cap-filter-bar-chips" aria-label="Applied filters">
      {active.map((f) => (
        <li key={f.href}>
          {renderLink ? (
            renderLink({
              href: f.href,
              className: "cap-chip",
              children: <ChipBody label={f.label} />,
            })
          ) : (
            <a className="cap-chip" href={f.href} aria-label={`Remove filter: ${f.label}`}>
              <ChipBody label={f.label} />
            </a>
          )}
        </li>
      ))}
      {clear && active.length > 1 && <li>{clearAll(clearHref, renderLink)}</li>}
    </ul>
  );
  const actions = (
    <>
      <div className="cap-filter-bar-actions">
        {/* Kept for no script and for Enter; hidden from sight when live, still a submit, and
            out of the tab order then, since a focused control nobody can see fails 2.4.7. */}
        <button
          type="submit"
          className={live ? "cap-sr-only" : "cap-btn"}
          tabIndex={live ? -1 : undefined}
          data-variant={live ? undefined : variant}
        >
          {resultCount === undefined ? applyLabel : resultsLabel(resultCount)}
        </button>
        {clear}
      </div>
    </>
  );
  const status = (
    <p className="cap-filter-bar-count" role="status">
      {count ?? ""}
    </p>
  );
  const body = drawer ? (
    <>
      {search && <div className="cap-filter-bar-search">{search}</div>}
      <button
        type="button"
        className="cap-btn cap-filter-bar-open"
        popoverTarget={drawerId}
        aria-haspopup="dialog"
      >
        {drawerLabel}
        {active.length > 0 && <span className="cap-filter-bar-badge">{active.length}</span>}
      </button>
      <div
        id={drawerId}
        popover="auto"
        className="cap-filter-bar-drawer"
        role="dialog"
        aria-label={drawerLabel}
      >
        <div className="cap-filter-bar-drawer-head">
          <h2 className="cap-filter-bar-drawer-title">{drawerLabel}</h2>
          <button
            type="button"
            className="cap-btn"
            popoverTarget={drawerId}
            popoverTargetAction="hide"
          >
            {closeLabel}
          </button>
        </div>
        {fields}
        {actions}
      </div>
      {chips}
      {status}
    </>
  ) : (
    <>
      {fields}
      {actions}
      {chips}
      {status}
    </>
  );
  const attrs = {
    method: "get" as const,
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
    return (
      <form ref={ref} {...attrs}>
        {body}
      </form>
    );
  return (
    <Form ref={ref} {...attrs} replace={live} preventScrollReset>
      {body}
    </Form>
  );
}

function ChipBody({ label }: { label: string }) {
  return (
    <>
      {label}
      <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
        <path
          d="M3 3l6 6M9 3l-6 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </>
  );
}

function clearAll(href: string | null | undefined, renderLink: FilterBarProps["renderLink"]) {
  const text = "Clear all";
  return renderLink ? (
    renderLink({ href: href ?? "", className: "cap-link-btn", children: text })
  ) : (
    <a className="cap-link-btn" href={href ?? ""}>
      {text}
    </a>
  );
}

// A labeled group of choices inside a bar's fields (Status, Topic): a fieldset whose legend names it.
export function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="cap-filter-group">
      <legend className="cap-filter-group-label">{label}</legend>
      <div className="cap-filter-group-options">{children}</div>
    </fieldset>
  );
}

// One choice with how many results it would leave. A choice with none is grayed and can't be picked (kept in
// view so the list of options doesn't jump), unless it is already ticked, so it can still be cleared.
export function FilterOption(props: {
  name: string;
  value: string;
  label: string;
  count?: number;
  checked?: boolean;
  type?: "checkbox" | "radio";
}) {
  const { name, value, label, count, checked, type = "checkbox" } = props;
  const none = count === 0 && !checked;
  return (
    <label className="cap-check cap-filter-option" data-empty={none ? "" : undefined}>
      <input type={type} name={name} value={value} defaultChecked={checked} disabled={none} />
      <span>{label}</span>
      {count !== undefined && (
        <span className="cap-filter-option-n">{count.toLocaleString("en-US")}</span>
      )}
    </label>
  );
}
