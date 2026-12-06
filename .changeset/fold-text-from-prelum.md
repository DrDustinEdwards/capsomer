---
"capsomer": patch
---

The catalog's accent fold and the showcase search's result marking use Prelum's `foldText` (`@drdustinedwards/site-helpers/slug`) instead of two copies. The fold now also reads `ß`, `ø`, `æ`, `œ`, `đ` and `ł` as `ss`, `o`, `ae`, `oe`, `d` and `l`, as the search index does, so a catalog filter and the search page agree. Capsomer needs Prelum 0.70.0 or later.
