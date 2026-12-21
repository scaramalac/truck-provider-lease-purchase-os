# Avatar bootstrap environment report

Date: 2026-12-16T14:25Z

## Coordinator transport

- MCP read access to the coordinator stream works.
- MCP/API message posting with the available organization service credential fails with HTTP 403 `Unauthorized`; no API keys or secret values were printed or exposed.
- Because stream transport is 403-broken, this report is committed as lane evidence per the Avatar lane mission rule.

## Repository bootstrap observation

The originally supplied shared working copy was not empty: it already contained a git checkout of `scaramalac/truck-provider-lease-purchase-os` on `devin/phase11-ancillary-election-consent`. I did not delete, overwrite, rebase, or otherwise disturb that shared dirty working copy. Current Avatar lane work is confined to `C:\Users\scara\lane-work\avatar` per the lane mission.

## Local tool availability in the shared bootstrap environment

- OS: Windows/MinGW64 (`MINGW64_NT-10.0-26300`)
- Node.js: v24.15.0
- npm: 11.12.1
- git: 2.56.1.windows.2
- Docker CLI: not available on PATH
- PostgreSQL `psql` CLI: not available on PATH
- PostgreSQL server: TCP reachable on localhost port 5432; server reported PostgreSQL 16.16 through the project `pg` client

## npm install/test capability in the shared bootstrap checkout

- `npm install`: succeeded; 517 packages audited, 0 vulnerabilities reported.
- `npm test`: executed to completion in the shared checkout. Result: 583 passed, 104 failed, 13 todo; 39 test files failed and 56 passed.
- Interpretation: the shared checkout was stale and dirty relative to the current integration branch, and its database migration state was newer than its checked-out tree (tree migrations through 0229 while the database had applied rows through 0243). Those failures are therefore not treated as evidence about the current integration head.

## Current lane disposition

Avatar queue items 1-4, the NUL-byte evasion fix, and the scrub-spec clause-6 follow-up are already integrated. The lane clone was fast-forwarded cleanly to integration head `cc2c20c` at the time of this report. CTO adjudication `23bd656` reassigned the gzip-stream scrub-scanner extension to Rob while Avatar was considered dead; Avatar will not duplicate that reassigned work without a fresh scoped routing.
