---
name: filter-bar
title: Filter bar
summary: A list's filters kept in the address as a GET form, working with no script or as you type.
parts: [css, ts, react]
tool: own JavaScript
states: [apply and clear, applies as you type, applied filters as chips, a phone drawer, nothing filtered]
added: 0.125.0
updated: 1.3.0
source: Foxhound (payments, customers, recommendations, webhooks), txasm (abstracts, awardees, documents), Capsid Portal (useNsFilter)
replaces:
  - 'function (hrefWith|clearHref)\('
  - '<Form method="get"'
---

# Filter bar

## Usage

```html
<form method="get" role="search" aria-label="Filter payments" class="cap-filter-bar" data-cap="filter-bar">
  <div class="cap-filter-bar-fields">[fields]</div>
  <div class="cap-filter-bar-actions">
    <button type="submit" class="cap-btn">Apply</button>
    <a class="cap-btn" href="/payments">Clear filters</a>
  </div>
  <p class="cap-filter-bar-count" role="status">12 of 40 payments</p>
</form>
```

```tsx
// Options on the same bar: applied-filter chips, grouped choices, the count on Apply, a phone drawer.
<FilterBar
  label="Filter articles"
  drawer
  search={<input className="cap-input" type="search" name="q" aria-label="Search articles" />}
  active={[{ label: "Topic: Pricing", href: "/articles?status=open" }]}
  resultCount={14}
  clearHref="/articles"
>
  <FilterGroup label="Topic">
    <FilterOption name="topic" value="pricing" label="Pricing" count={14} checked />
    <FilterOption name="topic" value="security" label="Security" count={0} />
  </FilterGroup>
</FilterBar>
```

## Accessibility

| Key | Does |
| --- | --- |
| Tab | Through the fields, Apply, Clear |
| Enter in a field | Applies |
| Enter on a chip | Removes that filter; the page reloads with it gone |
| Escape in the drawer | Closes it; focus returns to Filters |

- A search landmark with a name; each field has its label; the count is announced politely; a chip's name says it removes ("Remove filter: Topic: Pricing"); each group is a fieldset with a legend; a choice with no results is disabled, not hidden.
- Screen readers: no manual NVDA or VoiceOver run, by decision (2026-11-07); the automated browser checks and a front-end review stand in. Automated: see the site's Tests page.
- **Apply or live.** Several choices in one group (a multi-select) read better with Apply, so each pick doesn't reload the list under you; a search box and a single select read better live (`live`). The Apply button says what it will do: "Show 14 results" (`resultCount`; `setApplyCount` updates it as the fields change).
- **Applied filters** show as removable chips under the bar, each a link that drops just that one, with Clear all once there are two or more. Load the chips component's CSS with the bar.
- **Choices with no results** stay in view, grayed and unpickable (unless already ticked), so the list doesn't jump.
- **Phone.** With `drawer`, the search stays in the bar and the filters move into a drawer from the side, opened by "Filters" with the number applied. It overlays the page (never pushes the list down), keeps Apply and Clear in a footer, and closes with Escape, a tap outside or Close. It is a native popover, so it needs no script.
