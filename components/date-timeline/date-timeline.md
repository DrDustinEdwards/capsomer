---
name: date-timeline
title: Date timeline
summary: Dated steps in the order they fall, the next one marked and past ones quiet.
parts: [css, react]
tool: native
states: [next in the middle, all past, all later, dates only, other words for Next and passed, another time zone, narrow block as a column, a site's own look, forced colors]
added: 0.173.0
source: txasm's meeting dates (app/components/date-timeline.tsx, app/styles/admin-home.css)
replaces:
  - 'className="date-timeline"'
  - 'function DateTimeline\b'
---

# Date timeline

## Usage

```html
<div class="cap-date-timeline">
  <ol class="cap-date-timeline-list" aria-label="Submission dates, earliest first">
    <li class="cap-date-step" data-state="past">
      <span class="cap-date-step-dot" aria-hidden="true"></span>
      <span class="cap-date-step-label">Call for abstracts</span>
      <time class="cap-date-step-date" datetime="2026-09-01T14:00:00.000Z">Sep 1, 2026</time>
      <span class="cap-date-step-time">9:00 AM</span>
      <span class="cap-sr-only">, passed</span>
    </li>
    <li class="cap-date-step" data-state="next" aria-current="date">
      <span class="cap-date-step-dot" aria-hidden="true"></span>
      <span class="cap-date-step-label">Abstracts due</span>
      <time class="cap-date-step-date" datetime="2026-12-18T05:59:00.000Z">Dec 17, 2026</time>
      <span class="cap-date-step-time">11:59 PM</span>
      <span class="cap-date-step-flag">Next</span>
    </li>
  </ol>
</div>
```

```tsx
import { DateTimeline } from "capsomer/react/date-timeline";
<DateTimeline label="Submission dates, earliest first" zone="America/Chicago"
  steps={[{ key: "due", label: "Abstracts due", at: new Date("2026-12-18T05:59:00Z"), state: "next" }]} />
<DateTimeline labels={{ next: "Up Next", passed: "Done" }} dateOnly … />
```

## Accessibility

None: it holds no control.

- An ordered list named by `label`; each step reads its name, date and time, and a past step adds "passed" for a screen reader.
- The next step is `aria-current="date"` and carries the visible flag "Next", so it is not told by the dot's color alone. Past steps are quiet in color and in a filled dot.
- The date is a `time` element with the instant; the zone is written in the text, so the server and the browser agree.
- Forced colors draw the dots in system colors: outline for later, gray for past, Highlight for next.
