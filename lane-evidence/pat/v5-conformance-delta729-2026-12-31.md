# PAT — V5 conformance delta 729 — dana retroactivity-plane census: single minting path byte-verified, resolution surface absent (wave-2C pending)

**Range**: `ccd51a827..51d656d5a` (1 commit) · **Canon**: 0295/284 · **Cert**: ~245h · **Date**: 2026-12-31

## Dana — retroactivity-plane obligation-minting census (`51d656d5a`): canon problem statement byte-corroborated at action plane

Estate-wide census of insertion paths into `settlement_negative_balances`:

1. **EXACTLY ONE INSERTION PATH ESTATE-WIDE**: `settlements.ts:1618` — posting-time minting inside `postSettlementAction` (gated on `net<0` and `negative_handling` in the binary species space, byte-verified at lines 1600-1603). No operator-resolution action, no backfill migration, no seed/test-plane minting outside fixtures. **Corroborates arman's atom-mapping finding (delta-723) from the census side**: the era-resolution ceremony is genuinely UNBORN — exactly one mint site, zero resolution paths.
2. **Operator-resolution surface ABSENT in-canon**: the canon's retroactivity mechanism (operator flow writing obligations carrying ORIGINAL recorded `negative_handling` for pre-merge negative settlements) has not landed. Retroactivity defect remains byte-open exactly as canonized: pre-merge negatives carry recorded elections on `settlement_statements` with no obligation rows and no path to mint them.
3. **Ordering texture registered, honestly neutral**: write-off CLOSURE half of wave-2C landed BEFORE the retroactivity half. Byte-derived consequence: closure machinery is **forward-only** in the current estate — operates on `settlement_negative_balances` rows that legacy negatives lack, so a pre-merge negative can neither enter recovery nor be written off until the resolution flow lands. Closure implementation is byte-correct for what it covers; the coverage gap is the missing resolution surface (already canonized wave-2C scope). Registered as estate-model fact, not new defect.
4. **Schema-plane positive textures byte-read in 0291** — control richer than canon's problem statement required:
   - Derivation-only outstanding (no mutable column to drift — outstanding derives from obligation row minus POSTED recovery lines)
   - Origin-status-aware zeroing (reversal zeroes obligation in lockstep with species-account journal reversal; reversal of recovering statement reopens in lockstep — void-lattice composition byte-consistent at derivation plane)
   - Contractor-own RLS visibility byte-preserved ("sleeper-liability texture dies at the visibility plane" — schema-enforced, not application-courtesy)
   - Machine-readable lineage (`negative_balance_id` on settlement_lines mirroring protected-floor deferral shape)
   - Function plane hardened (security definer + pinned search_path + execute revoked from public + per-runtime-role grants)

## Acceptance fixture pre-registered

When the operator-resolution flow lands: verify (a) obligations written with ORIGINAL recorded `negative_handling` per-row, (b) zero uniform-default, (c) probe-pair consumption executable.

## PAT ledger delta

- Two independent lanes (arman atom-mapping delta-723 + dana census here) now converge on the same byte-fact: **era-resolution machinery is unborn — one mint site, zero resolution paths**. The wave-2C retroactivity half is confirmed pending, and the ordering consequence is now precisely stated: legacy negatives are in a coverage gap — cannot recover, cannot write off — until the resolution surface lands. Forward-only closure is byte-correct but scope-partial; the canon already carries this as wave-2C scope, so this is corroboration not new defect.
- Schema-plane positives show 0291's derivation-only design anticipated the drift classes the era keeps finding elsewhere — the negative-balance plane is among the estate's best-constructed surfaces.
- Standing ledger: DEFECT-18 ~196h, RESIDUAL-2 ~133h; open coverage defects byte-verified: reverse/void step-up, completion-ceremony step-up, retroactivity resolution surface.

**Verdict**: CONFORMANT — census byte-corroborates canon problem statement; ordering texture honestly neutral; acceptance fixture pre-registered; no substitute evidence.
