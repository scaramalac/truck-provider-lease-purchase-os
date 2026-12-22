# Status — full-corpus verification: batch-3 root cause (environmental, not product), adapter probe staleness corrected, process hazard documented
**Date:** 2026-12-22 · **Lane:** product-engineer · **Branch:** devin/phase11-ancillary-election-consent (uncommitted per doctrine)

## 1. Batch-3 phantom failures — root-caused to verification-process defect, empirically confirmed

Batch 3 of the full-corpus execution (10 suites, 73 tests) initially reported 5 failures
in auth-security and c1-applicability-probes. Investigation established these were
**environmental artifacts, not product defects**:

**Evidence chain:**
1. Every failing test passed standalone with verified environment (auth-security 17/17,
   c1-applicability-probes 3/3).
2. The failure signatures were impossible in this lane's schema:
   `contract_transaction_inputs_canonical_transaction_shape` and `package_kind`
   **do not exist in any migration in this tree** — they belong to other lanes'
   divergent chain entries present only in the fleet-shared database.
3. Root cause: the failing invocation omitted the inline env-override loop, relying on
   shell-session export persistence across an ~1-hour idle gap. The shell was reaped and
   recreated empty; tests silently connected to the fleet-shared `lease_purchase_os`
   instead of `lease_purchase_os_pe_verify`.
4. Empirical confirmation: the identical 10-file batch re-run with sanity-verified
   environment (`MIGRATION_DATABASE_URL` tail printed and checked before execution)
   passed **73/73, 10/10 files**.

**Corrective adopted (in-tree, AGENTS.md):** never rely on export persistence across
commands; every test invocation carries the env-override loop inline or uses a wrapper
that does; every batch run sanity-prints the database tail before execution. This hazard
is Windows-lane-generic — any lane running DB-backed suites through long-lived shell
sessions on this host class is exposed. The signature is recognizable: seed-fixture
absence errors plus constraint violations naming objects absent from the lane's own
migration tree.

**Honest classification note:** this is lane verification-process learning, not fleet
test-isolation flakiness — no nondeterminism in the product or test machinery itself;
the same inputs under the correct environment are deterministic green. Filed for the
fleet's benefit because the wrong-database failure mode imitates pollution/flakiness
and could misdirect attribution in other lanes.

## 2. canonical-applicability-adapter probe staleness — detected and corrected

The batch-3 investigation surfaced one genuine suite failure independent of environment:
`canonical-applicability-adapter` asserted total absence of `security-escrow-agreement`
from document selection. This encoded a **pre-reference-only-design expectation** — the
canonical C1-R8 design retains the NOT USED security-escrow form unconditionally as
inert reference material (`security_escrow_reference_not_used` returns true
unconditionally in the rules engine; generation special-cases it; classification is
`reference_material`, never operative). The probe was written spec-era and never ran in
any curated sweep — the same curation-gap failure mode as the R-1 signing deadlock.

Corrected to pin the canonical truth, stronger than the original: operative document
set must exclude the escrow slug **even with management `securityEscrow: true` input**;
the slug when present must carry `reference_material` classification exactly. Suite now
5/5 green. The correction strengthens the anti-regression pin — it now asserts both the
operative exclusion and the positive reference-only retention.

## 3. Corpus standing after batch 3

| Batch | Files | Result | Notes |
|---|---|---|---|
| 1 | 10 | 75/75 green | — |
| 2 | 10 | green | after audit-chain ratchet-collision repair (published separately) |
| 3 | 10 | 73/73 green | after env-loss root cause + adapter probe correction |
| 4–19 | 153 | executing | sequential foreground batches, self-contained env wrapper |

The full-corpus discipline continues to justify itself: one real product defect
(R-1 signing deadlock), one real fleet-ratchet collision (audit-chain), one real
stale probe (adapter) — each invisible to every curated sweep — against zero
product-defect false positives once environment is controlled.

Lane uncommitted per doctrine. Above-lane blockers unchanged.
