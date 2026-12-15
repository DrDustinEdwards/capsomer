// Mounts the filter bar specimens. Every element with data-mount="<state>" gets that state.
import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { countText } from "../content/content.ts";
import { FilterBar, FilterGroup, FilterOption } from "./filter-bar.react.tsx";

function Fields({ id }: { id: string }) {
  return (
    <>
      <div className="cap-field">
        <label className="cap-field-label" htmlFor={`${id}-q`}>
          Name or email
        </label>
        <input className="cap-input" id={`${id}-q`} type="search" name="q" defaultValue="rivera" />
      </div>
      <div className="cap-field">
        <label className="cap-field-label" htmlFor={`${id}-status`}>
          Status
        </label>
        <span className="cap-select-wrap">
          <select className="cap-select" id={`${id}-status`} name="status" defaultValue="open">
            <option value="">Any</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </span>
      </div>
    </>
  );
}

const TOPICS = [
  ["pricing", "Pricing", 14],
  ["billing", "Billing", 9],
  ["security", "Security", 0],
] as const;

function Groups({ id }: { id: string }) {
  return (
    <>
      <FilterGroup label="Topic">
        {TOPICS.map(([v, l, n]) => (
          <FilterOption
            key={`${id}-${v}`}
            name="topic"
            value={v}
            label={l}
            count={n}
            checked={v === "pricing"}
          />
        ))}
      </FilterGroup>
      <FilterGroup label="Status">
        <FilterOption name="status" value="open" label="Open" count={11} type="radio" />
        <FilterOption name="status" value="closed" label="Closed" count={12} type="radio" />
      </FilterGroup>
    </>
  );
}

const SPECIMENS: Record<string, () => ReactNode> = {
  plain: () => (
    <FilterBar
      label="Filter people"
      action="#"
      clearHref="#"
      count={countText(3, 40, { noun: "person", plural: "people" })}
    >
      <Fields id="plain" />
    </FilterBar>
  ),
  live: () => (
    <FilterBar
      label="Filter jobs"
      action="#"
      live
      clearHref="#"
      count={countText(12, 40, { noun: "job", plural: "jobs" })}
    >
      <Fields id="live" />
    </FilterBar>
  ),
  active: () => (
    <FilterBar
      label="Filter articles"
      action="#"
      clearHref="#"
      resultCount={14}
      active={[
        { label: "Topic: Pricing", href: "#remove-topic" },
        { label: "Status: Open", href: "#remove-status" },
      ]}
      count={countText(14, 40, { noun: "article", plural: "articles" })}
    >
      <Groups id="active" />
    </FilterBar>
  ),
  drawer: () => (
    <FilterBar
      label="Filter articles"
      action="#"
      clearHref="#"
      drawer
      resultCount={14}
      search={
        <input
          className="cap-input"
          type="search"
          name="q"
          aria-label="Search articles"
          placeholder="Search"
        />
      }
      active={[{ label: "Topic: Pricing", href: "#remove-topic" }]}
      count={countText(14, 40, { noun: "article", plural: "articles" })}
    >
      <Groups id="drawer" />
    </FilterBar>
  ),
  empty: () => (
    <FilterBar
      label="Filter drafts"
      action="#"
      clearHref={null}
      count={countText(40, 40, { noun: "draft", plural: "drafts" })}
    >
      <Fields id="empty" />
    </FilterBar>
  ),
};

for (const el of Array.from(document.querySelectorAll<HTMLElement>("[data-mount]"))) {
  const render = SPECIMENS[el.dataset.mount ?? ""];
  if (render) createRoot(el).render(<StrictMode>{render()}</StrictMode>);
}
