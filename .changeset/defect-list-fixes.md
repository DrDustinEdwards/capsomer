---
"capsomer": patch
---

The graph links a box only to a path on the site or an http(s) address, so `/\evil.example`, `\\evil.example` and a bare relative name are no longer put into an `href` (a changed HTML contract: such a box is drawn without its link). `checkQrUrl` refuses an address with a user name or password, because a scanner opens the host after the `@`. The email body reader drops a `script`, `style`, `head`, `title`, `template` or `noscript` that never closes, to the end of the text. `offline-keep` unregisters only the worker of the cache and scope it emptied, not every worker with the same file name. The server-sent events reader ends an event on any empty line, including `\n\r\n`. The `/network.json` health probe sends only its own `accept` header, so a visitor's conditional headers cannot turn it into a 304. `token-check` says `--strict` fails the build when it does, and the CI header no longer calls the token check non-blocking.
