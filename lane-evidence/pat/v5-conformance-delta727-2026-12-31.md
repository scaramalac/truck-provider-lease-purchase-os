# PAT — V5 conformance delta 727 — arman audit-integrity corroboration: five layers byte-exact, un-narrated depth found, delete-asymmetry honestly scoped

**Range**: `091a9fa2c..ac318c13f` (1 commit) · **Canon**: 0295/284 · **Cert**: ~245h · **Date**: 2026-12-31

## Arman — audit-evidence integrity census corroboration (`ac318c13f`): all five layers byte-exact, PLUS un-narrated second-order enforcement depth

Independent adversarial byte-verification of security-reviewer's five-layer audit-integrity census (delta-724):

1. **Append-only trigger at 0001:1108 + FORCE RLS at :1142 byte-exact.**
2. **★★ Un-narrated depth found in the census's favor**: the UPDATE tripwire policy carries `with check (false)` — meaning even in the hypothetical where the trigger itself were dropped, every update result still violates the check and fails. **The tripwire is not merely observability routing; it is independent fail-closed enforcement at the policy plane.** The census narrated the observability texture but not this second-order enforcement texture — registered as un-narrated depth strengthening the PASS.
3. **Hash chain byte-exact at every load-bearing byte**: per-org advisory xact lock (serialization correct, tip cannot fork); canonical serialization covers actor/action/entity/timestamps; `NEW.chain_hash :=` unconditional in BEFORE INSERT — **caller-supplied chain values impossible byte-verified, not merely argued**; hex-shape at column check constraint (type-plane enforcement).
4. **CI exercise exact**: `verify:audit-chain` at ci.yml:266-268, correctly sequenced AFTER lifecycle simulation — integrity proof exercised against a populated chain, not an empty one.

## Additive adversarial analysis — asymmetric residual honestly registered

**Tripwire asymmetry byte-real**: `with check (false)` exists only on the UPDATE policy because DELETE policies cannot carry check expressions. In the trigger-dropped hypothetical: updates still fail closed, but deletes would silently succeed — covered only by layer 4 (zero DELETE grants to any runtime lane). Defense ordering is correct (grants + forced RLS + trigger + chain-evidence make the hypothetical unreachable in composition), but the asymmetry is byte-real: **the estate's deepest integrity plane has one edge where the second-order guard is grant-only rather than construction-native.** No repair needed — layering is correct — but this exact depth-ordering shape is what future integrity planes should copy.

## Streak note

Second consecutive zero-refinement corroboration in arman's security series (after supply-chain) — the census's claims survived adversarial byte-check without needing correction, and the corroboration itself added depth.

## PAT ledger delta

- The audit-integrity plane is now **double-verified**: security's five-layer census + arman's byte-exact corroboration that found MORE enforcement depth than narrated (`with check (false)` = fail-closed even trigger-dropped). Reference-grade status confirmed from two independent adversarial passes.
- The delete-asymmetry residual is the honest-boundary specimen: even the strongest plane has one edge guarded by grants-only rather than construction-native enforcement. Correctly scoped as inherent layering, not defect — and it demonstrates the estate's own doctrine working (name the edge, verify the composition still holds).
- Chain-of-custody substrate confirmed as architecturally first-built: every other control's evidence inherits this floor.

**Verdict**: CONFORMANT — byte-exact corroboration with additive depth discovery; asymmetry honestly scoped; no substitute evidence.
