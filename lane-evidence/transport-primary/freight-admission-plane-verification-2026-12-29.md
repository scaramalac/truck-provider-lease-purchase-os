# Freight Admission Plane Verification + Genuine Calculation-Plane Unblock
**Lane**: transport-primary · **Date**: 2026-12-29 · **Canon head at measurement**: evidence-only traffic since `383724733`
**Subject estate**: verify DB `lease_purchase_os_tp_verify` · genuine UI, owner principal (`settlement.import` permission)
**Method**: genuine freight creation through the real form (Playwright, real browser, real server action) — positive control + duplicate refusal + byte-exact database verification

## Verdict: PASS 5/5 — admission plane sound, narrated, and the calculation plane is now genuinely unblocked

| Measurement | Outcome |
|---|---|
| F1 genuine freight creation accepted | **PASS** — row `80a64a58-7b3d-4732-ac23-7d01fe67f127` created through the genuine form; redirect carries the created id |
| F1b database row byte-exact to submission | **PASS** — contractor, contract instance, external record id, freight date, linehaul $1,525.00, accessorial $125.00, miles 612.00/38.00, status `approved_for_settlement`, unallocated — every field exactly as submitted, zero transformation |
| F1c estate positioned | **PASS** — contract-linked (`c976bd37`), unallocated, approved: sweepable texture present |
| F2 duplicate resubmission refused keyed | **PASS** — `error=duplicate-freight`; uniqueness `(organization_id, provider, contractor_id, external_record_id, revision_identifier)` enforced at the data plane |
| F2 duplicate banner rendered | **PASS** — *"Freight transaction rejected: this external record/revision already exists for the contractor."* — a **narrated refusal**: positive control demonstrating the keyed-copy mechanism working exactly where copy exists (contrast with yesterday's silent keys) |

## Decisive textures

1. **Freight admission is direct-insert, no approval ceremony**: `createFreightTransactionAction` (`lib/actions/settlements.ts:42-71`) lands rows directly as `approved_for_settlement` — the admission control is the uniqueness constraint plus the permission gate, not a workflow. Audit logged (`settlement.freight_transaction_created`).
2. **Narration asymmetry confirmed in-vivo**: the duplicate key is one of the 25 narrated keys; admission keys measured silent yesterday sit on the same page. The mechanism works where copy exists — the census finding is a copy-coverage gap, now doubly confirmed by contrast.
3. **Genuine unblock of the calculation plane — no fabrication**: yesterday's terminal boundary registration said the estate supports no genuine settlement origination because all unallocated freight carried `contract_instance_id=null` (seed texture). The registered unblock path was "a deliberate estate-construction epic driving genuine freight admission through the UI." **That path is now executed**: row `80a64a58` is contract-linked, unallocated, approved, dated 2026-12-09 — inside the open window after contractor1's posted Dec 1-7 settlement. Every byte of it entered the estate through the genuine product surface with genuine authentication, genuine permission, and genuine audit texture. The calculation plane (`createSettlementDraftAction` — percent-snapshot tripwire, waterfall computation, floor machinery) is now exercisable end-to-end for the first time in the lane. Registered as next-cycle work: genuine draft creation for contractor1 Dec 8-14, calculated-line truth audit against contract terms, and — if floor texture arranges — the first genuine recoupment measurement path.

## Harness note
`networkidle` wait after DOM-content-loaded resolves the hydration-race texture registered yesterday — this run's submissions all landed first-try. Login single-submit with window-rotation retry remains the reliable shape.

## Reproduction
Harness `.tmp-tp-freight-admission.ts` in workspace root (ephemeral per convention). Note: re-running creates additional genuine freight rows (by design — each run uses a unique record id); the duplicate-refusal probe re-uses the run's own row.
