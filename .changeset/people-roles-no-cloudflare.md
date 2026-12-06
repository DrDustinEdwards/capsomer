---
"capsomer": minor
---

People and roles no longer shows a Cloudflare column or claims a sync: Carrel and dustinedwards.info do not sync Cloudflare Access any more. Removed: `PersonRow.sync` and `syncError`, `HistoryEntry.cloudflare` and `cloudflareError`, the `syncText` and `cloudflareText` exports of `capsomer/behavior/people-roles`, the table's Cloudflare column and its `.cap-people-sync` and `.cap-people-sync-error` classes, the history rows' status, and the `retry` intent and Retry button. The table has four columns (a change-title row spans four, not five), the history row has two grid columns, the remove confirm no longer mentions a Cloudflare seat, and the add form says "They are listed as soon as you add them." A site that passes `sync`, `syncError`, `cloudflare` or `cloudflareError` must stop (dustinedwards.info's members page does) and stop handling the `retry` intent.
