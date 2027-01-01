---
name: tour
title: Tour
summary: "A guided tour: one popover that moves from one part of the page to the next, a step at a time."
group: primitive
parts: [css, behavior, react]
tool: own JavaScript
states: [closed, first step, a middle step, last step]
added: 3.1.0
updated: 3.1.0
source: the product tours of Stripe, Linear and Intercom, rebuilt on Capsomer's popover with no backdrop
replaces:
  - "shepherd-|driver-popover|introjs-|react-joyride"
---

# Tour

## Usage

```html
<button type="button" class="cap-btn" data-tour-start="tour-checks">Show Me How</button>

<div class="cap-popover cap-tour" id="tour-checks" popover="manual" role="dialog" aria-labelledby="tour-checks-title" aria-describedby="tour-checks-text" data-cap="tour" data-arrow
  data-steps='[{"target":"#checks","title":"Checks","text":"Every check the watcher ran, newest first."}]'>
  <div class="cap-popover-header">
    <h2 class="cap-popover-title" id="tour-checks-title" data-tour-title></h2>
    <p class="cap-popover-description" id="tour-checks-text" data-tour-text></p>
  </div>
  <span class="cap-popover-arrow" aria-hidden="true"></span>
  <div class="cap-tour-foot">
    <span class="cap-tour-count" data-tour-count aria-live="polite"></span>
    <button type="button" class="cap-btn" data-variant="quiet" data-size="sm" data-tour-skip>Skip</button>
    <button type="button" class="cap-btn" data-size="sm" data-tour-back>Back</button>
    <button type="button" class="cap-btn" data-variant="primary" data-size="sm" data-tour-next data-tour-done="Done">Next</button>
  </div>
</div>
```

```tsx
const [open, setOpen] = useState(false);
<button type="button" className="cap-btn" onClick={() => setOpen(true)}>Show Me How</button>
<Tour steps={steps} open={open} onEnd={() => setOpen(false)} />
```

## Accessibility

| Key | Does |
| --- | --- |
| Enter or Space on Next | Moves to the next step; on the last step it ends the tour |
| Enter or Space on Back | Moves to the step before |
| Esc, or Skip | Ends the tour; focus returns to the control that started it |
| Tab | Leaves the popover for the page, which stays usable |

- The popover is `role="dialog"`, named by the step's title and described by its text. It is not modal: nothing on the
  page is made inert, and there is no backdrop.
- Each step moves focus to Next, so a screen reader reads the step's title and text as the dialog's name and description.
- The step count is a polite live region.
- A tour is offered, never started on its own: a control the person presses starts it. A step whose target is not on the page is left out.
- The part of the page a step is about gets a 2px ring, and is scrolled into view, at once under reduced motion.
