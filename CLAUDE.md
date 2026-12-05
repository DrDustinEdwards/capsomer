# CLAUDE.md - capsomer

Capsomer, the design system for the network's sites; showcase https://capsomer.dustinedwards.info. Public repo.

## Rules for this repo

- A changeset names every removed or renamed token or class and every changed HTML contract: other sites break on them.
- **Production.** Never deploy, tag, release or run production DDL from a session, except a table drop Dustin approved on a card with row counts; a merge deploys. Back up and restore D1 only with d1-dump.

## Commands

- `npm run check` locally. `npm run e2e` (about 1,700 browser tests) runs in CI; run it locally only when needed.
