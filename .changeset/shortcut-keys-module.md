---
"capsomer": minor
---

The key-cap helpers `keysFragment`, `keyCaps`, `capName` and `grouped` move out of the shortcut registry into their own module, `components/shortcuts/shortcut-keys.ts` (`capsomer/behavior/shortcuts/shortcut-keys`). The registry (`capsomer/behavior/shortcuts/shortcuts`) no longer exports them or carries their code, so a page that loads the registry only to register shortcuts no longer downloads the key-cap rendering that only the "?" sheet and the command menu use. A site that imported any of the four from `capsomer/behavior/shortcuts/shortcuts` imports it from `capsomer/behavior/shortcuts/shortcut-keys` instead; no site in the network did. The registry now exports `parseStep` and `stepsOf` for the new module. No token, class or HTML contract changed.
