---
"capsomer": minor
---

A menu group's heading reads as the parent of its links, in the wide panel and in the phone's sheet. `.cap-site-header-panel-label` and the sheet's `--header-sheet-label-*` defaults are now the links' size, in the full ink (`--text`) and semibold, where they were a smaller muted caption (`--fs-detail`, `--muted`, medium). In a sheet without an icon column (`data-sheet-icons="auto"`), the rows under a heading sit one step in from it. A site that set the `--header-sheet-label-*` tokens keeps its own values.
