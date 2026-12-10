---
"capsomer": patch
---

The shortcut registry splits in two so a page that only registers a key no longer loads the "?" sheet's opener. `components/shortcuts/shortcut-registry.ts` (new; `capsomer/behavior/shortcuts/shortcut-registry`) holds the registry state, the keydown listener, `registerKey`, `isTyping`, `isImeEnter`, the single-key switch and the rest of the plain registry. `shortcuts.ts` keeps `register`, `start`, `list`, `enhance`, `setSheetOpener` and the lazy load of the sheet, and re-exports every name the registry has, so every import from `capsomer/behavior/shortcuts/shortcuts` still resolves. A site that wants to stay out of the sheet imports `registerKey` (and the like) from `shortcut-registry`; Capsomer's own components that never open the sheet now do. One registry, one set of state. No token, class or HTML contract changed.
