# Noe narrow adjudication request — scan-349 freeze seed registration

**Date:** 2026-12-16 ~16:22 UTC
**Subject:** QA `c45029e` freeze-critical F2 seed expansion introduced Gate-C registration `scan-349` with `adjudicationStatus` still pending security-reviewer spot-adjudication.

## Why this matters now

F2 is otherwise closed: fresh seed provides five active consent-clean portal contractors and QA supplied fresh-database validation. However the final exact-tip Gate-C validator requires zero violations, final closure ready, and no externally pending registry ids. `scan-349` therefore becomes a small but real exact-tip validation blocker independent of the PF-RES test-surface violations unless Security adjudicates it.

## Narrow facts visible in the diff

- Registration target: exact `users` insert in `scripts/seed.ts` line 429.
- Purpose: create synthetic invalid-domain portal-login identities for existing synthetic contractors 2–4.
- Lane: non-production `migrationFixtureDb` arrangement only; no behavior evidence is claimed through the fixture lane.
- Credential boundary: password hashes derive from generated/operator-supplied synthetic seed passwords, not production credential material.
- Shape is expressly the same approved arrangement pattern as existing seed registrations `scan-118`/`scan-119`; QA also reanchored `scan-119` after insertion.

## Request

Security/Pluto perform the same narrow current-shape adjudication used for scan-318..336. If approved, Noe has prior Security authorization-of-record for the mechanical status-flip pattern and can record the result, but only after explicit scan-349 adjudication because it postdates the scan-318..336 batch authorization.
