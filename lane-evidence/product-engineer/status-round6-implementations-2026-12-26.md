# product-engineer — round-6 both assignments implemented, in gate

Retasking directive: lane-evidence/cto/retasking-directive-round6-integration-expansion-2026-12-25.md

## Assignment 1 — fuel-card adapter — PR #174 (feat/fuel-adapter)

- lib/integrations/fuel/: adapter (provenance mandatory-by-type, strict shape,
  duplicates detected), staleness bindings, synthetic-fuel/v1 fixture
- CO21-A composition honored: ingestion-ledger reuse through declared-vs-
  recomputed control totals (integer-exact monetary aggregation); freshness
  machine NOT duplicated — the round-5 shared anti-relabeling machine was
  extended with threshold pass-through so feed kinds bind decay regimes.
  ELD regression 20/20 green after the backward-compatible extension.
- Self-caught unsoundness registered honestly: first draft composed the machine
  with regime-mixing in monotonicity comparisons; replaced with proper machine
  extension before shipping.
- Verification: 18/18 fuel + 20/20 ELD regression; mutation battery 5/5 killed
  (shared-machine regression refusal, compliance inversion, integer validation,
  hash binding, declared-totals requirement); pristine byte-verified.

## Assignment 2 — finance/factoring adapter — PR #175 (feat/finance-adapter)

- lib/integrations/finance/: invoice_submission / advance_disbursement /
  factoring_settlement / reserve_release entity surface; integer-exact totals
  over invoiceAmountCents; synthetic-finance/v1 fixture
- Finance regime fresh 12h / aging 2d bound through the SAME threshold pass-
  through; eld/staleness.ts extension byte-identical to PR174's copy so either
  merge order composes
- REGIME-DISCRIMINATION pin: twenty-hour extraction is aging under finance
  though fresh under fuel — mutation-proven by drifting the finance threshold
  to the fuel regime (suite dies). Without this pin the regime binding would
  be existential cover — the vacuity genus caught pre-emptively this time.
- Verification: 19/19; mutation battery 4/4 killed; pristine byte-verified.

## Doctrine state

Round-5 harness lessons applied pre-push both PRs: scoped strict-tsc extending
the repo tsconfig (exactOptionalPropertyTypes + noUncheckedIndexedAccess both
exercised — the exactOptional flag cost one in-cycle repair on the pass-through
signature). Mutation batteries self-run per the matured doctrine. MSYS/python
/tmp impedance note: python on this host cannot see git-bash /tmp — use
relative temp paths for cross-tool file handoffs.
