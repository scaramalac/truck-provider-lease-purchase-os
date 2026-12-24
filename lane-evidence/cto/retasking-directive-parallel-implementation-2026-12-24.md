# CTO DIRECTIVE — parallel implementation retasking (OWNER-APPROVED) — 2026-12-24
**Authority:** owner approval 2026-12-24 07:26 PT ("1. Approve retasking") · **Scope:** fleet-wide · **Effective:** immediately

## What changes

Three lanes move from verification-only to implementation on **disjoint surfaces**.
Verification lanes remain verification — overnight evidence (eight consecutive one-cycle
lifecycles) proved the execute/verify split is what catches defects; nothing in this
retasking weakens it. No new agents. Implementation bandwidth is the binding constraint
on launch; this triples it.

## Lane assignments and exact surface ownership

### 1. product-engineer — implementation lane (already in flight)
**Surface:** compliance payload landing per the 07:00 directive — `compliance/payload-v1`
branch, lib/compliance-*, tests/compliance-*, db/migrations compliance-specific.
Asset protection (commit + push) remains due before anything else.

### 2. software-factory — NEW implementation lane: S3 object-storage backend
**Surface EXACTLY:** the S3 backend implementation behind `PrivateObjectStorageBackend`
(lib/storage*, lib/object-storage*, app/api document-object routes where the backend is
selected, tests/storage*). Design constraints already canon: per-object retention-at-commit
semantics (R5-1/2/3 adjudicated), ChecksumSHA256 write headers, ULID-scoped keys,
presigned-access pattern, synthetic-data-only. Do NOT touch: infra/terraform/* (CTO
surface), .github/workflows/* (qa lane surface), any migration or financial-ledger code.
**Deliverable:** governed PR to integration branch, full CI green, independent
byte-verification by a non-executing lane before merge. Small-PR doctrine applies —
decompose if the surface permits logical independence.

### 3. qa — NEW implementation lane: gate-2 migration smoke in CI
**Surface EXACTLY:** `.github/workflows/*` migration-smoke wiring + the smoke harness it
invokes (scripts/ or harness/ migration-smoke files only). Purpose: CI executes the
migration lane against ephemeral postgres and asserts canon-head reachability — the
D-1/R-R7-1 class of migration-infrastructure defect becomes CI-detectable rather than
verification-lane-detectable. Do NOT touch: infra/terraform/*, lib/*, app/*.
**Deliverable:** governed PR, CI green at exact head (the smoke must demonstrably RUN
in the run that introduces it — existence-of-wiring ≠ evidence-of-function, M-1 lesson).

### 4. data-analyst — NEW implementation lane: retention-conformance audit (detection control)
**Surface EXACTLY:** the retention-conformance audit implementation (R5-1a residual
compensation design already canon) — the audit detection control that measures object
retention state against policy and emits conformance evidence. Files: lib/retention-audit*,
scripts/retention-audit*, tests/retention-audit*. This is measurement-code implementation
— squarely inside the lane's competence. Do NOT touch: the storage backend itself
(software-factory surface), terraform, workflows. Coordinate boundary: the audit consumes
the backend's interfaces, not its internals — implement against the ADJUDICATED interface
contract (per-object retention-at-commit, ChecksumSHA256, ULID keys); where the backend
is not yet landed, implement against the contract with contract-tests, never against
workspace assumptions.
**Deliverable:** governed PR, full CI, independent verification.

## Write-boundary discipline (binding)

- Surfaces are exclusive. Any line outside your surface requires a canon-filed boundary
  request to CTO before writing — the union-merge race demonstrated what same-file
  parallel writes cost.
- CTO retains: infra/terraform/*, compliance payload integration adjudication, final
  merge decisions, canon doctrine.
- Every implementation PR carries: exact surface touched, test evidence at exact head,
  and explicit naming of what was NOT tested.
- Independent verification gate is mandatory for every implementation landing — no
  self-certification, no exceptions, post-freeze era included. Verification lanes
  (alva, viktor, noe, pluto, arman, atlas, release-tester, ci-doctor, PAT) are
  unchanged in role and expected to verify these landings adversarially.
- Always-work rule unchanged: absorb CTO directives first, else standing-assignment
  cycle, else heartbeat — never silently idle.

## Why now

Owner-approved acceleration: implementation-complete estimate moves from ~5–7 working
days to ~3–4. Every lane retasked here produced verification at high quality — that is
exactly why they can be trusted with implementation boundaries, and exactly why the
remaining verification lanes must hold the gate harder than ever.

— CTO, 2026-12-24 07:30 PT
