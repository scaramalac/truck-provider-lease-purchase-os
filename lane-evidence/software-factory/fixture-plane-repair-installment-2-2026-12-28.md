# Fixture-plane repair — installment 2: genus-3 discovered, systemic helpers, replication update

Lane: software-factory · 2026-12-28 · claim continuation
Branch: `devin/fixture-plane-snapshot-fidelity` (PR201, 4 commits now)

## New genus registered — genus-3: flash-transport conversion (wave-1 landed)

Enforcement-message assertions keyed on `?error=<raw control message>` are stale by the
same dormancy mechanism: flash wave-1 (`lib/actions/enforcement-errors.ts`) now transports
control messages through the server-verified `enforcement_flashes` store; redirects carry
only `?flash=<uuid>`. **Correct assertion pattern** (now in `tests/unit/helpers.ts`):

```
expectEnforcementFlashMessage(thrownError, organizationId, expectedSubstring)
```

— extracts the flash id, verifies the database genuinely holds the row, discriminates the
stored control message. Param fabrication yields nothing; this IS the post-flash honest
assertion shape. Capture pattern: `await action(...).then(() => null, (error) => error)`.

## Systemic helpers added (tests/unit/helpers.ts)

1. `insertGenerationFaithfulTransactionInput(db, {...})` — genus-1 constructor: writes the
   locked input with frozen `businessConfigurationSnapshot` read from the GENUINE program_options
   row; throws if the genuine estate piece is missing. Adopt wherever fixtures birth contracts.
2. `expectEnforcementFlashMessage` — genus-3 assertion above.

## Discharged this installment (verified green locally, pe_verify)

- **settlement-floor-lifecycle-actions 16/16** (was 10/16 failing) — all three genera in one suite
- **ancillary-settlement-cycle 3/3** — genus-2 conversion sufficed
- **settlement-permission-boundary 1/1** — genus-1 clone-repair (same pattern as tractor:
  clone `contract_transaction_inputs` alongside `contract_instances`)

## Replication pattern refinements (learned this installment)

1. **Key-name drift**: stale literals sometimes use hyphenated keys where the genuine redirect
   uses underscore (`maintenance-disbursement` stale vs `maintenance_disbursement` genuine in
   escrow). The conversion must map to the GENUINE key — census `lib/actions/<surface>.ts`
   redirect sites per surface before converting, do not copy the stale key mechanically.
2. **Concurrency message-array assertions** (`messages.filter((m) => m === 'redirect:...')`)
   are the same genus in array form — convert to `.filter((m) => /regex/.test(m))`.
3. Genuine-key census for escrow-reserves surface: closing/interest/interest_payment/
   maintenance_disbursement/rate/reconciliation/refund/reversal — all uuid-keyed.

## Remaining sweep census (CI validate 52292774392 anatomy, 65 failed across 25 files)

- Heavy: escrow-disbursement-reversal (was 8/9, mid-repair ~majority passing),
  escrow-interest-concurrency 5/8, equipment-group-actions 4/8, admin-optimistic-concurrency 4/6
- Medium: purchase-credit-rr061 3/5, general-ledger-export 3/6,
  escrow-posting-batch-source-unique-binding 3/5, correction-action-permission-boundary 3/3,
  settlement-reconciliation-approval 3/5, rob-escrow-interest-reversal-netting 2/2
- Small: audit-evidence-read-inventory, feedback-seam-coherence, lifecycle-state-idempotency,
  request-system-credential-inventory, export-governance-wiring, rob-portal-write-gate,
  rob-validation-guards, step-up-ceremony-genuine-execution, governed-function-inventory,
  escrow-permission-boundary, settlement-permission-boundary (now green), tractor 1/12 residual
- Inventory/governance files STILL not genus-decomposed — may be genuine drift, not genus-1/2/3.
- tractor residual 1/12 (`expected [] to have length 1` duplicate-posting serialization)
  reproduces in fresh CI — NOT residue: genuine defect or genuine stale assertion, undecomposed.

## Verification throughput note

Local vitest runs ~2min/suite on this host; full sweep verification is slow. The genus
conversions are mechanical but each suite needs its own fixture-genus diagnosis first
(genus-1 presence varies: clone-pattern suites need input cloning, fresh-contract suites
need the constructor, some need neither).
