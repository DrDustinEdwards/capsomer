# CLAUDE.md - capsomer

Capsomer, the design system for the network's sites; showcase https://capsomer.dustinedwards.info. Public repo.

## Rules for this repo

- **Production.** Deploy, release, tag or change a live database only when Dustin tells you to; otherwise a merge deploys. Back up and restore D1 only with d1-dump.

## Commands

- `npm run check` locally. `npm run e2e` (about 1,700 browser tests) runs in CI; run it locally only when needed.
