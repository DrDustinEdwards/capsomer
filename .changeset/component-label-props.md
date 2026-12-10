---
"capsomer": minor
---

The React admin shell and bulk action bar take an optional `labels` prop for their own visible words, so a site whose labels are in Title Case can say them its way. `AdminShell` labels: `collapseMenu`, `expandMenu` and `refresh` (each one is the control's name, its visible words and its tip). `BulkBar` labels: `selectAll` (a function of the total, such as `(n) => \`Select All ${n} In View\``), `clearSelection`, `dismissResults`, `nothingSelected`, `done` and `notDone`. Any label you leave out keeps today's words, so no site changes unless it passes `labels`. The admin shell's collapse control also reads `data-cap-collapse-label` and `data-cap-expand-label` for the same two words when the script renames it. No token, class or other HTML contract changed.
