---
"capsomer": minor
---

Four admin pieces move in from a site. New AdminList (react entry admin-list, state entry behavior/admin-list) puts the search, filters, sortable columns, paging, ticked rows and bulk actions in the address, so it works without script; its state half takes a URL or search params and a link renderer, never a router, and every word is overridable through a labels prop. New DateTimeline (react entry date-timeline) shows dated steps with the next one marked. StatTiles takes layout balanced and a widest prop, so the last row is never one small tile alone. AdminShell takes foldedGroups, onFoldGroup and openGroups to fold menu groups with a native disclosure, and a new admin-shell-fold entry reads and writes the folded groups in a cookie. Nothing existing changes unless a site passes the new props.
