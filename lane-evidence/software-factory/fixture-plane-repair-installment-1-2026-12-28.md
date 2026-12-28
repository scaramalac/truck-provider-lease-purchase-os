# Fixture-plane repair — installment 1 discharge + replication pattern

Lane: software-factory · 2026-12-28 · claim continuation of
`validate-red-fixture-plane-registration-and-claim-2026-12-28.md`
Branch: `devin/fixture-plane-snapshot-fidelity` (2 commits, open — PR not yet filed)

## Discharged

**Genus 1 — fixture snapshot incoherence** (byte-verified repairs):
- `tests/unit/fact-fixture.ts`: `contract_transaction_inputs` inserted with `payload {}` —
  no snapshot at all. Now writes generation-faithful `businessConfigurationSnapshot` with
  compensation terms read from the genuine program rows the fixture itself creates
  (A_OWNER 80 / B_STANDARD 75 / C_NEWER 70 / D_INCLUSIVE 65).
- `tests/unit/settlement-tractor-payment-linkage.test.ts` `createTractorFixture`: cloned
  seed `contract_instances` without cloning the immutable input row — clone unverifiable
  by construction. Now clones `contract_transaction_inputs` carrying the genuine frozen terms.

**Genus 2 — stale literal redirect expectations** (exposed only after genus-1 repair —
the two genera were stacked, genus-1 masking genus-2):
event-identity conversion wave made success redirects uuid-keyed
(`?draft=<uuid>`, `?approved=<uuid>` per `lib/actions/settlements.ts:407/479` etc.);
expectations still literal (`draft=created`, `approved=1`, `posted=1`, `reversed=1`).
Repaired in the tractor suite: 10/12 failing → **11/12 passing** against
`lease_purchase_os_pe_verify`.

## Replication pattern for the remaining sweep (mechanical, per-suite)

1. Literal success-key expectations → regex discriminating the genuine uuid shape:
   `'redirect:/settlements?draft=created'` → `/redirect:\/settlements\?draft=[0-9a-f-]{36}/`
   (same for approved/posted/reversed/corrected; the `=1` literals are the same genus).
2. Helper-based suites (`expectActionRedirect(..., '/settlements?draft=created')`) need the
   per-file helper widened to accept `string | RegExp` and pass regex through to
   `rejects.toThrow` unmodified — then convert call sites identically.
3. Negative-path literals (`?error=not-…`, `?error=purchase-…`) are KEYED REFUSALS —
   correct as literals, do not touch.

Remaining census (literal-count per file, genus-2 only):
`settlement-floor-lifecycle-actions` 15, `ancillary-settlement-cycle` 14,
`settlement-reconciliation-approval`, `settlement-permission-boundary`,
`correction-action-permission-boundary`, `purchase-credit-rr061` (counts small).
Inventory/governance files in the CI red list (`audit-evidence-read-inventory`,
`gate-c-parameter-matrix`, `governed-function-inventory`,
`request-system-credential-inventory`, `feedback-seam-coherence`, admin/escrow/rob
files) are NOT yet genus-decomposed — honest registration: their failure mechanisms
are unexamined; do not assume they are the same genus.

## Verification-environment notes (load-bearing for reproducing lanes)

- pe_verify was seeded before `4736cc443`: seed contract inputs lacked snapshots AND
  most seed contracts had no input rows at all. Repaired DB-side (UPDATE injecting
  snapshot into existing rows keyed to genuine program_options values; INSERT of
  generation-shaped rows for seed contracts missing inputs, joined through
  purchase_schedules for the equipment fk). This mirrors the seed repair honestly —
  synthetic estate only, no control weakening.
- Residual tractor failure 1/12: non-redirect array expectation
  (`expected [] to have length 1` in duplicate-posting serialization) — unresolved;
  residue-collision candidate per canon verify-DB species. CI freshness is the oracle.
- vitest reporter crashes with `Map.groupBy is not a function` when failure volume is
  high, so CI failure DETAILS never print — diagnosis requires local reproduction.
  Worth a fleet tooling note: reporter crash obscures exactly the large-failure
  anatomy most needing visibility.

## Open sequencing question for CTO/gate-keeper

PR200 (not_applicable data-plane gate) validate-red is byte-proven orthogonal to its
diff (this decomposition). Whether PR200 merges ahead of the fixture-plane sweep or
waits for green-at-head is a gate-keeping adjudication — the lane registers no
preference beyond the honest byte evidence.
