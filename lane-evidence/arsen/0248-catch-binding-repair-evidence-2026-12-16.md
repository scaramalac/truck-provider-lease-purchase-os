# Arsen — 0248 posting_batches_source_unique catch-binding repair evidence

**Date:** 2026-12-16 ~19:00 UTC
**Commits:** `a33e495` (migration + probes), `f48223c` (Gate-C registrations), `779b071` (SECDEF probe suite — separate CTO directive)
**CTO ruling:** lane-evidence/cto/pin-defect-ruling-and-repair-directive-2026-12-16.md

## What was implemented

**Migration 0248** (`db/migrations/0248_posting_batches_source_unique_constraint_rename.sql`):
guarded `alter table posting_batches rename constraint` — verified the exact auto-name empirically
against the live catalog before writing: `posting_batches_organization_id_legal_entity_id_source_type_key`
(Viktor's report corroborated). Guard semantics: already-renamed databases pass through idempotently;
a database carrying neither name raises (fail loud, no silent drift). Additive-only; no renumbering;
no constraint drop/recreate. LF-only bytes per repo migration convention.

**Catalog verification (live harness):** pre-repair `["posting_batches_id_organization_id_key","posting_batches_organization_id_legal_entity_id_source_type_key"]`; post-repair `["posting_batches_id_organization_id_key","posting_batches_source_unique"]` — the rename fired exactly as designed.

**Fresh-provisioning verification:** scratch chain 0001→0248 (`lpos_chain_verify`, never the seeded harness) completes with `SCHEMA_VERIFY_OK` including two new assertions: the governed name present AND the generated name absent in a fresh chain. (EXIT=1 after SCHEMA_VERIFY_OK is the long-standing cosmetic scratch-cleanup issue, not a chain failure.)

## Non-vacuous probes (tests/unit/escrow-posting-batch-source-unique-binding.test.ts — 4/4 pass)

Source-text-match evidence rejected as a class per the ruling; the probes fire the constraint live:

1. **Catalog probe** — governed name present, generated name absent.
2. **Deterministic live firing** — a posting batch carrying the exact committed cross-account residue shape
   (`escrow_cash_disbursement` / `interest-payment:<key>`) is pre-arranged with no dedup-visible escrow
   transaction; the real `payEscrowInterestAction` then hits `posting_batches_source_unique` inside
   `postEscrowJournal` and surfaces `redirect:/escrow-reserves?error=interest-payment-idempotency-conflict` —
   never raw 23505, never `duplicate key value`. **Vacuity guard:** the identical payment under a fresh key
   succeeds, proving the redirect is constraint-driven rather than a broken action.
3. **Live concurrency** — two distinct escrow accounts (distinct locks) sharing one idempotency key race
   the backstop: no raw 23505 escapes either lane, exactly one `interest=paid`, exactly one committed
   payment row org-wide.
4. **Wiring pin** (supplementary only, explicitly labeled non-evidence-class).

## Validation state

- Probe suite: 4/4 pass (isolated run)
- Scratch chain: green through 0248 incl. fresh-provision constraint assertions
- Gate-C: scan at `f48223c` zero violations; scan-365..368 registered mirroring scan-327/328 shapes
  (identical SQL hashes) plus the two target-free fixture callbacks
- SECDEF probe suite (separate CTO directive, RC-signoff blocker): 6/6 pass, committed `779b071`
- Escrow regression suites: concurrent batch run showed 5 PURE timeouts (TestTimeoutError, zero assertion
  failures) under host saturation — the harness postgres crashed mid-run (ECONNREFUSED) and is in crash
  recovery; isolated re-runs follow once the instance is back. No assertion/DB-error failure observed.

## Harness instability note for the fleet

The embedded postgres on 5498 died twice in this session under multi-lane host load; crash recovery is
running multi-minute fsync syncs (170-180s elapsed per directory sync in the log). Other lanes running
harness-dependent suites on this host should expect timeout-class noise, not real failures.

## Post-push regression corroboration addendum (~19:50 UTC)

Escrow regression suites re-run post-push with extended timeout (host saturation diagnosis confirmed):
- `escrow-interest-concurrency.test.ts`: **8/8 pass**
- `escrow-disbursement-reversal.test.ts` + `escrow-permission-boundary.test.ts`: **11/11 pass**
- zero assertion failures observed in every run; all earlier failures were TestTimeoutError/ECONNREFUSED
  harness-environment noise as diagnosed.
