# UAT execution environment baseline — ATLAS lane

Date: 2026-12-16
Executor role: ATLAS specification lane (acting as evidence executor per coordinator priority item 27)
Boundary: synthetic/nonproduction only. All data in this environment is seed-generated synthetic. Nothing here authorizes production use, real contractor enrollment, binding execution, or real funds movement.

## Pinned commit

- Commit under test: 7a63e227c73d7fdb564b1a3c5519b0060369cd5b — the production build (.next BUILD_ID I5izLE71DY4xQuawJRnsl, built 2026-12-15 18:41 PST) was produced from a clean working tree at exactly this commit. The integration branch advanced afterward (evidence-only commits); build and database are deliberately frozen as a consistent pair for the duration of the execution pass.
- Clone: C:\Users\scara\lane-work\atlas (isolated lane clone — never the shared working copy)

## Environment

- Node v24.15.0, npm 11.12.1, Windows host (MINGW64)
- PostgreSQL 16 portable instance (shared local cluster), dedicated per-lane database `lease_purchase_os_atlas` — isolated from other lanes' databases
- Migrations: all applied through 0236_signature_provider_neutral_slots (migration run completed clean)
- Seed: scripts/seed.ts with lane-controlled SEED_OWNER_PASSWORD / SEED_CONTRACTOR_PASSWORD (values never committed)
- Application: production build + next start on port 3110 (ports 3100-3102 in use by other lanes)
- Base URL: http://localhost:3110

## Migration defect discovered during setup (flagged for implementation lanes)

Migration 0027_backup_search_path_hardening.sql contains a blanket DO block that iterates all public-schema functions owned by current_user and runs alter function on each. The block does not filter out aggregates. The citext extension (created by 0001) registers min(citext)/max(citext) AGGREGATES owned by the creating user; when migrations run as that same user, 0027 fails with '"public.min" is an aggregate function', rolling back the entire migration chain on a fresh database. Reproduced deterministically in scratch database migtest.

Environment-only workaround used here (no canon edit, implementation lanes own the fix): pre-installed citext into pg_catalog in the atlas database before migrating, so its aggregates fall outside the public-schema iteration. Canonical fix recommendation: add `and p.prokind = 'f'` to the 0027 DO-block query. Severity: blocks any fresh-database provisioning where the migration user creates the extension — including the RC validation environment build unless already worked around. Cross-reference: this affects phase12 RC gate reproducibility and phase13 infrastructure provisioning runbooks. Independently corroborated: lane-evidence/rob/tip-3eb12f9-verification.md records the identical defect, same one-line prokind fix recommendation, same whole-chain-abort analysis ("non-blocking on this lineage — CI PG build unaffected"). Two independent lane reproductions.

## Roles/users available (seed)

- info@truckprovider.com — company_owner (MFA required) — used as MGMT-LEGAL/MGMT-OPS evidence actor
- synthetic.contractor1@example.invalid — contractor portal user (no MFA) — CONTRACTOR-UAT actor
- synthetic.controller@example.invalid / synthetic.accounting@example.invalid — finance roles (random unknown passwords; not used unless reset through approved means)
