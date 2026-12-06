---
"capsomer": patch
---

The usage meter's text always starts with its bold lead, so a total that does not reset no longer prints "Does not resets not reset". The `capsomer` command no longer needs Prelum or devkit for `report` and `token-check`; Prelum loads only for the commands that read component pages. Importing `capsomer/palette` no longer reads the importer's `--family`, `--seed`, `--anchor` or `--out` flags. The README lists the measured fallback fonts as `MEASURED` has them, and a test keeps it so.
