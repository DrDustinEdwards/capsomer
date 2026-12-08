---
"capsomer": minor
---

The toolbar no longer uses the browser's native `focusgroup` attribute: its own roving-tabindex script runs on every browser. Chromium (checked in 158) logged the console error "focusgroup requires a recognized behavior token" when the attribute was taken off again (a bar detaching, a React effect cleanup), so each rich-text field logged it, and a site had to delete `HTMLElement.prototype.focusGroup` to keep its console clean. That guard can go. The keys are unchanged: one tab stop, arrows (swapped right to left, Up and Down in a vertical bar), Home and End, wrapping at the ends, and a disabled control skipped. `NATIVE_FOCUSGROUP` is no longer exported from `capsomer/behavior/toolbar`, and a toolbar no longer gets a `focusgroup` attribute. No token, class or HTML contract changed.
