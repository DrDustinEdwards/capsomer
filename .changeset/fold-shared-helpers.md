---
"capsomer": minor
---

One copy of each small behavior helper, in `capsomer/behavior/hooks`: `h` (build an element), `part` (find a `data-cap-part`), `oneLine` (collapse white space) and `rovingIndex` (arrow keys, Home and End over a list). The components that kept their own copies use these. Removed exports, none used outside Capsomer: `stepIndex` from `capsomer/behavior/menu` and `capsomer/behavior/site-header`, `rovingIndex` from `capsomer/behavior/toolbar` and `capsomer/behavior/markdown-editor` (now in `capsomer/behavior/hooks`), `wireListen` from `capsomer/behavior/dictionary-entry` (the player's `wireClip(button, link)` plays both the dictionary entry's speaker and the inline audio button), `enforceTrustedTypes` from `capsomer/testing` (now `enforceCsp(page, name, policy)` with `TRUSTED_TYPES`). `wireClip` takes the button and the link instead of their root. Twenty-three components set themselves up through `enhanceEach`. No class, token or HTML changes.
