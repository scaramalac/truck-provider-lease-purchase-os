# Ancillary restoration path: void-lifecycle execution verification

**Lane**: transport-primary | **Date**: 2027-01-01 | **Mode**: domain-truth audit + execution measurement, evidence-only
**Artifact species**: lifecycle-path execution proof — the byte-read-not-exercised residual from the void-lifecycle arc, measured end-to-end

## Executive summary

[TO COMPLETE — measurement in flight]

## Byte-level anatomy (pre-measurement census)

### The restoration mechanism

`voidSettlementAction` (`lib/actions/settlements.ts:1192-1203` per void-lifecycle artifact citation) restores ancillary charge economics when a pre-posting settlement is voided: charge events linked through the voided statement's lines flip `invoiced → authorized` with `settlement_line_id` nulled. The composition sweep query (`settlements.ts:193-206`) picks exactly `status='authorized'` charges within the settlement period under active elections — so restoration returns the charge to collectible state byte-exactly. Doctrine coherence at byte level: void undoes the invoicing exactly because the invoice never crystallized into ledger money.

### Adjacent-plane symmetry census

- **Reversal path carries zero ancillary references** (byte-verified grep count 0 in `reverseSettlementAction` vs 22 in the void path) — but this is doctrine-covered, not a gap: reversal of pass-through-carrying settlements is gated behind the correction-artifact machinery (`pass-through-lineage-required` refusal; `advancePassThroughCorrectionApprovalAction` multi-cycle approval ceremony with ledger-link lineage). The two paths have disjoint input domains: void is pre-crystallization, reversal is post-posting with journal lineage. Registered as byte-census context, not a finding.
- The void audit payload itself carries `restoredAncillaryCharges` count (`settlements.ts` void tail) — the audit plane knows the restoration's cardinality; measured as an atom.

## Execution measurements

[TO COMPLETE — arc in flight]

## Infrastructure honestly registered

- Dev server cold-compile textures as canonized (9min `/settlements` compile); zero reaping events this arc.
- Harness anatomy correct on first execution (ConfirmSubmitButton two-click canon applied) � the measurement failure is genuinely product-side, verified against server-log bytes rather than assumed.
- First-draft harness V0 oracle carried a redundant self-join query (dead code, `.catch`-guarded) � registered; preC query is the measurement of record.

## Reproduction

Harness `.tmp-tp-ancrest.ts`; output `%TEMP%/ancrest-out.txt` shape `ANCILLARY-RESTORATION n/n` + JSON. Zero-arrangement fixture: estate charge `cb00c155` invoiced into draft `d1603664` (period 2026-12-15..21, Synthetic Contractor 1) — voiding exercises the restoration path end-to-end.
