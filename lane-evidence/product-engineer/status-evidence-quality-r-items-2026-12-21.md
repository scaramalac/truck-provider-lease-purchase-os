# Status: evidence-quality remediation items R-1 through R-8 — implementation complete

**Lane**: product-engineer · **Date**: 2026-12-21 · **Branch**: `devin/phase11-ancillary-election-consent` (uncommitted per doctrine)
**Input**: lane-evidence/compliance/canon-compliance-remediation-spec-2026-12-21.md — implementation-grade items R-1 through R-8, acceptance probes non-negotiable

## Item-by-item closure

### R-1 — legal-execution reconciliation gate (migration 0252)
DB trigger enforcement: electronic execution completion requires a matched envelope
reconciliation record in-transaction; manual execution requires a verified review with
submitter/reviewer separation. Both completion paths (webhook and synthetic) record
matched reconciliation before state transition. Probes in
`tests/unit/execution-decision-gates.test.ts` — 3/3 green, each expected-raise probe in
its own savepoint scope.

### R-2 — legal-significance decision enforcement (migration 0252)
`management_decisions` trigger: legal-significance-typed decisions cannot reach terminal
status without a recorded professional-review state transition carrying reviewer identity.
Verified green in the same suite.

### R-3 — posted-row privilege audit artifact
`lib/posted-row-privilege-audit.ts` — ratchet audit comparing exact privilege state for
journal_entries/journal_lines/posting_batches/settlement_lines/settlement_statements
against the pinned baseline (reads pg_catalog `relacl`; information_schema lacks runtime
visibility). Baseline pins current UPDATE/DELETE grants as governed-path because legitimate
reversal paths exist. Probes in `tests/unit/posted-row-privilege-audit.test.ts` — 2/2 green:
green audit vs current schema; unratcheted UPDATE grant to PUBLIC fails naming the grant,
revocation returns green.

### R-4 — privileged-MFA enforcement-point machinery (migration 0253)
Step-up verification records carrying action-class/timestamp/MFA-method, policy registry
binding exact freshness windows (financial_approval 600s, legal_execution 300s,
administrative_configuration 900s — product/legal decision, bound by probe), enforcement
oracle `assert_privileged_step_up` raising on missing/stale verification, append-only
evidence rows. Wired into completion points: `approveSettlementAction` (financial),
`verifyManualExecutionAction` (legal execution), `assignUserRoleAction`/`revokeUserRoleAction`
(administrative) — refusal is operator-visible redirect, never a crash. Probes in
`tests/unit/privileged-step-up-mfa.test.ts` — 5/5 green: R4-DENIED/R4-FRESH/R4-STALE
(window boundary ±1 second, exact values bound)/R4-EVIDENCE-SHAPE/R4-WIRED. Regression
fixtures in 7 affected suites updated to record step-up rows exactly as production requires.

### R-5 — named-auditor read-only regression
`tests/unit/auditor-readonly-regression.test.ts` — green. Adversarial fixture: real user
carrying `independent_auditor` role; every write/manage permission mechanically scanned
from action sources resolves false through the runtime oracle `user_has_permission`;
`finance.profitability.read` resolves true (verification function not locked out); pin
binds by exact role name through the FK — renaming fails loudly.

### R-6 — audit-chain verifier live re-execution
`scripts/verify-audit-chain.ts` logic extracted byte-exact into injectable-row-source form.
`tests/unit/audit-chain-verification.test.ts` — 2/2 green: live DB rows verify; corrupted
copy fails with `chain hash payload mismatch`. FORCE RLS on audit_events makes live-row
corruption impossible by design — sensitivity proven at verification-input layer, honestly
classified.

### R-7 — launch-gate coverage registry ratchet
`lib/launch-gate-registry.ts` — consequential-action registry (contractor activation,
contract execution, escrow contribution/disbursement, settlement posting, bank payments,
title transfer) ratcheted against migration-scanned `launch_gate_approved` wiring in both
directions. `tests/unit/launch-gate-registry-ratchet.test.ts` — 3/3 green: no drift;
ungated-action addition fails naming the surface; coverage removal fails naming the surface.

### R-8 — destructive-protection runbook
`docs/DEPLOYMENT.md` — Direct database access restrictions section: machine-enforced vs
procedure-enforced exactly distinguished (direct psql/dropdb outside the script is NOT
machine-blocked, honestly disclosed), credential custody, break-glass procedure, provider-level
deletion protection honestly classified as manual-evidence. `tests/unit/destructive-protection-runbook.test.ts`
is the documentation validator — 4/4 green.

## Migration-steward note

Migration 0253 joins 0249/0250/0251/0252 in the steward-coordination inventory — the
fleet-shared dev database has other lanes' content at colliding numbers. All verification
runs against the isolated lane database `lease_purchase_os_pe_verify` (pure chain from this
tree). `npm run db:migrate` applies 0253 green with automatic privilege alignment for all
4 actor roles.

## Verification matrix (isolated lane DB)

| Suite | Result |
|---|---|
| execution-decision-gates (R-1/R-2) | 3/3 |
| posted-row-privilege-audit (R-3) | 2/2 |
| privileged-step-up-mfa (R-4) | 5/5 |
| auditor-readonly-regression (R-5) | 1/1 |
| audit-chain-verification (R-6) | 2/2 |
| launch-gate-registry-ratchet (R-7) | 3/3 |
| destructive-protection-runbook (R-8) | 4/4 |
| settlement-reconciliation-approval + admin-users-cut-conformance (R-4 regression) | 10/10 |
| settlement-permission-boundary + settlement-floor-lifecycle-actions | 17/17 |
| ancillary-settlement-cycle + settlement-tractor-payment-linkage + purchase-credit-rr061 | 20/20 |

Core canon-compliance suites re-verified green on the final tree:
spec-probe-ids + c1-applicability-probes + h0-artifact-probes + contract-generation +
c2a-unresolved-probes + signing-gate-c2a — 37/37. R-item batch final tally: R-1/R-2 3/3,
R-3 2/2, R-4 5/5, R-5 1/1, R-6 2/2, R-7 3/3, R-8 4/4 — all green.

## Honest residuals

- Step-up MFA records are written by fixture/machinery; the user-facing step-up ceremony
  UI (fresh TOTP prompt at action time) is future work — the enforcement oracle and policy
  are complete and probed, the capture surface is the remaining piece.
- R-4 wiring covers the three enumerated representative completion points per action class;
  extension to every privileged action is mechanical future work using the same helper.
- Full-tree typecheck remains a CI/Linux requirement at push time (environmentally impossible
  on this host, documented in prior evidence).
- Standing: no landing without migration-steward coordination, two PASS reviews.
