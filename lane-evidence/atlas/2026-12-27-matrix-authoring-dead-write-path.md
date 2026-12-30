# ATLAS census — TP-LP-048 matrix authoring is a DEAD WRITE PATH at two independent byte depths: the generation gate can never be satisfied in current canon

Lane: atlas (healthy-minnow) — CTO round-11 rendered-interface verification census. Date: 2026-12-27.
This atom is the root-cause byte-proof of the signing-plane blockage: the matrix artifact the generation gate requires cannot be authored through the application by anyone, ever, in the current canon.

## The defect chain — byte-complete at four depths

**Depth 1 — missing table grant.** `transaction_related_party_matrix_artifacts` grants byte-enumerated: `lpos` (owner, all privileges) and `lpos_runtime_contractor` (SELECT only). **`lpos_runtime_management` has zero grants — not even SELECT.** Migration 0251 (which created both artifact tables) contains zero grant statements; no later migration repairs it (canon byte-verified at tip 0287, lane DB migrated to tip). Server log byte-captured: `error: permission denied for table transaction_related_party_matrix_artifacts` (SQLSTATE 42501) on the genuine authoring submission.

**Depth 2 — RLS WITH CHECK admits only the system actor.** After a disclosed lane-DB corrective grant (see harness note), the write still fails — server log byte-captured: `new row violates row-level security policy for table "transaction_related_party_matrix_artifacts"` (42501). Policy byte-read: `transaction_related_party_matrix_actor_isolation` is a single ALL-command policy whose `qual` permits management SELECT within organization — but whose `WITH CHECK` is `(app_actor_type() = 'system')` **only**. INSERT/UPDATE by management is refused regardless of grants.

**Depth 3 — no security-definer alternative exists.** The migration-0255 commentary shows the estate's intended pattern for tables whose WITH CHECK is system-only: writes route through controlled security-definer functions (the step-up ceremony machinery does exactly this). Byte-verified estate-wide: **no controlled matrix-write function exists in any migration**. `persistMatrixArtifact` (lib/contracts/matrix-persistence.ts line 40) performs a plain INSERT through the management request-actor connection — unconditionally dead against the policy as written.

**Depth 4 — compound with the workflow-bootstrap deadlock.** Even if the matrix write path is repaired, generation additionally requires the contractor financing election, which (per the companion atom) is structurally unrecordable for any post-seed contractor because workflow instances are created only inside generation itself (rolled back on failure) or by seeds. **The signing plane is deadlocked at a minimum of two independent structural depths, plus the artifact-gate itself.**

## Consequence chain (byte-traced)

`authorMatrixArtifactAction` (compliance surface) → `persistMatrixArtifact` plain INSERT as management → 42501 at table-grant depth (unrepaired canon) or RLS depth (even after grant) → bare **500** to the user (additionally a conversion escape: the catch maps only `matrix row` messages; permission/RLS errors fall through the taxonomy).

## Adjacent render-depth defect filed — placeholder divergence

The matrix form's only shape documentation is its textarea placeholder — byte-copied and submitted verbatim through the genuine UI: **refused with `matrix_error=matrix-row-invalid`** (confirmed end-to-end). The placeholder (`partyName`, `entityType`, `commonOwnership:{value}`…) diverges from the validator's required shape (`legalName`, `ownershipPercentType[]`, boolean/null fact fields). An operator following the form's own example can never author anything — even if the write path were live. The placeholder appears to document an older schema iteration.

## Doctrine byte-read in passing (the machinery is correct at the design depth)

- H0-R3: unknown (null) mandatory facts are representable but execution-blocking — the matrix must state verified facts only and never fabricate
- artifact hash self-verification at write time AND at load time (`matrix artifact … content hash mismatch — artifact integrity failure`)
- execution-blocking evaluation: empty rows, null facts, missing evidence source/date/reference, or counsel review ≠ `approved_with_controls` all block execution with enumerated reasons

## Harness arrangements (disclosed)

1. Lane-DB corrective grant `grant select, insert on transaction_related_party_matrix_artifacts to lpos_runtime_management` applied byte-side purely to measure the next depth — it does NOT repair the path (RLS still refuses) and does not touch canon. Adjudication belongs to product-engineer: either the WITH CHECK gains the management clause (if management authoring is intended) or a controlled security-definer writer is added (if the system-only posture is intended) — the current state satisfies neither reading.
2. Matrix probe driven as owner (governance.manage byte-verified) through the genuine /compliance rendered form; negative/positive submissions byte-observed in server log and pg_policies.

## Census-program significance

This is the first plane where rendered verification reached a write path that is unconditionally dead for every principal in every configuration — not a population lattice, not a missing fixture, not a workflow ordering: a structural impossibility. Every prior "generation blocked at matrix gate" measurement (mine, angel's) is now root-caused: even with perfect fixtures, elections, and inputs, the gate's prerequisite artifact cannot exist.
