# Fixture-plane replication guide (CTO, 2026-12-28) — validate-green critical path

Local repro harness (byte-proven, 2s per suite): fresh database `lpos_ci_repro` on VM postgres,
`npm run db:migrate` (282 migrations apply clean), `npm run db:seed`, then
`npx vitest run tests/unit/<suite>.test.ts` — env files copied from main repo with database
name rewritten. Working tree: merged ap-w2+canon estate at /tmp/apw2-merge-test.

CI baseline after the canon→ap-w2 merge (run 52299601551): 73 failed unit tests across ~20
suites. THREE genera, each with byte-exact repair templates already landed in canon:

## Genus 1 — compensation-snapshot tripwire (dominant, ~50+ failures)
Symptom: `redirect:/settlements?error=compensation-snapshot-missing` where draft creation
was expected. Cause: CS-1 correctly refuses settlement creation when the contract's frozen
snapshot is absent; fixtures cloning or scratch-building contract instances never mirrored
the contract_transaction_inputs row. Repair: `mirrorContractTransactionInputs` (clone shape)
or `mirrorSeedContractTransactionInputs` (scratch shape) in tests/unit/helpers.ts — call
immediately after the contract_instances insert. NEVER weaken the control; the mirror is
generation-faithful. Template: settlement-tractor-payment-linkage (12/12 green),
settlement-floor-lifecycle-actions (16/16 green).

## Genus 2 — event-identity echo expectations (~20 failures)
Symptom: expected `redirect:/settlements?approved=1` got `approved=<uuid>`. The echo
conversion made success params carry the object id. Repair: literal suffix expectations
become `/redirect:\/settlements\?<key>=[0-9a-f-]{36}/` regexes. Keyed ERROR literals stay
exact. Absorb-disclosure refinement: exact-retry/concurrent-retry cases no longer produce
`=duplicate`/`already-exists` literals — both redirects carry the SAME object uuid; assert
`new Set(uuids).size === 1` (single-write proven by uniqueness).
Template: escrow-disbursement-reversal (9/9 green).

## Genus 3 — flash-transport enforcement expectations
Symptom: expected keyed literal or /frozen/ message match, got `redirect:?flash=<uuid>`.
Enforcement refusals are server-minted flashes now. Repair: `expectEnforcementFlashRedirect`
in helpers.ts — verifies transport shape AND server-side control_message content from the
enforcement_flashes row, so the test still discriminates WHICH control fired. Never bare
shape-match. Template: floor-lifecycle PF-RES CAPORDER + dispute-frozen tests.

## Remaining suites (CI failure counts)
escrow-interest-concurrency 5, equipment-group-actions 4, admin-optimistic-concurrency 4,
settlement-reconciliation-approval 3, purchase-credit-rr061 3, general-ledger-export 3,
escrow-posting-batch-source-unique-binding 3, correction-action-permission-boundary 3,
rob-escrow-interest-reversal-netting 2, feedback-seam-coherence 2, audit-evidence-read-inventory 2,
ancillary-settlement-cycle 2, rob-validation-guards 1, rob-portal-write-gate 1,
lifecycle-state-idempotency 1, governed-function-inventory 1, export-governance-wiring 1,
request-system-credential-inventory ?, escrow-interest-reversal ?
Note: the inventory/wiring singletons (governed-function-inventory, export-governance-wiring,
audit-evidence-read-inventory) may be a FOURTH genus — census pins exact byte enumerations
that the union estate legitimately changed; those need pin updates with adjudication, not
fixture mirrors. Verify which genus before editing.

Vitest tooling note: `Map.groupBy is not a function` crashes the reporter at high failure
volume — error details never print in CI; always repro locally.
