---
"capsomer": patch
---

Fix the React `CopyButton`: a press copied nothing when no `onCopied` was given. The handler was written `onCopied?.(await copy(value))`, and an optional call that short-circuits never evaluates its arguments, so without `onCopied` the copy never ran and no Copied or Copy failed message showed. The press now always copies (or shares), then tells `onCopied` the outcome. The logic lives in the new `press()` in `copy.ts`, which has unit tests.
