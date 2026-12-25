---
"capsomer": patch
---

The rich text cleaner keeps at most 32 tags one inside another (`RICH_TEXT_MAX_DEPTH`): a tag opened deeper is dropped with its close and its text is kept. Markup nested thousands deep overflowed the stack in `parseRichText`, `sanitizeRichText`, `richTextPlain` and `richTextWords`. No real text nests that far, so saved content reads the same.
