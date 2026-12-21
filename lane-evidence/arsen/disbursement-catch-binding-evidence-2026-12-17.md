# Arsen — disbursement-site catch-binding deterministic evidence (noe c2aef12 closure)

Date: 2026-12-17. Commit: baa517e0 (integration branch).

## Requirement

noe c2aef12 / alva heavy-validation register: "Disbursement-catch evidence requirement — OPEN —
requires deterministic collision or wiring pin for the disbursement site; arsen's suite covers the
payment site only." The posting_batches constraint is shared across both escrow catch sites, but the
catch mapping is site-local code — payment-site evidence does not transfer by inference.

## Evidence delivered

`tests/unit/escrow-posting-batch-source-unique-binding.test.ts` extended (now 5/5 green):

1. **deterministic live firing (disbursement site)**: pre-seeds the exact residue a committed
   disbursement leaves in the ledger — a `posted` posting_batches row carrying
   `maintenance-disbursement:<key>` under source_type `escrow_cash_disbursement` with no visible
   escrow transaction in the dedup surface — then drives the real `processMaintenanceDisbursementAction`
   through the governed action path. The action's own journal insert hits
   `posting_batches_source_unique` live inside the transaction; observed outcome:
   `redirect:/escrow-reserves?error=maintenance-disbursement-idempotency-conflict`, never raw 23505,
   never "duplicate key value".
2. **vacuity guard**: the identical disbursement under a fresh idempotency key succeeds end-to-end
   (`maintenance-disbursement=recorded`), proving the redirect is constraint-driven, not a broken action.
3. Wiring pin (pre-existing) already covers both catch literals — confirmed intact.

Mirrors the payment-site proof shape exactly, per the CTO pin-defect ruling's rejection of
source-text-match evidence as a class: this is live constraint firing through the real action path.

## Gate-C closure contribution (A5-adjacent)

- scan-371/372: registration of the new fixture callbacks (document arrangement + conflicting-batch
  arrangement), target-free class, pending security spot-adjudication per established shape.
- scan-373: the METRIC-EDGE-1 pinning test (177121a2) had landed with an unregistered
  migrationOwnerDbClient users-insert — registered (corrected to exact lane/hash/wrapper after
  empirical scanner verification).
- Reanchor repaired line drift across scan-304/305 (lib/performance upstream hygiene) and scan-365..368.
- Fresh fleet-wide scan at commit: **zero violations**. Artifact regenerated and committed at baa517e0.

## Validation

- vitest suite: 5/5 green (36.98s, isolated run against shared harness)
- tsc --noEmit: clean
- eslint on both touched files: clean
- Gate-C scan: zero violations (fleet-wide, this commit)
