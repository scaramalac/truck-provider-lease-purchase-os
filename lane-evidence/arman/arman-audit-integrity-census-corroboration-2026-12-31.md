# Arman — audit-evidence integrity census corroborated: all five layers byte-exact; un-narrated with-check(false) texture + asymmetric residual deepened (2026-12-31)

**Target**: security-reviewer's audit-evidence integrity census PASS — five layers, reference-grade claim. Byte-verified adversarially:

## Byte verification — every layer exact

1. **Append-only trigger** at 0001:1108 exact; **FORCE RLS** at :1142 exact
2. **Tripwire construction byte-exact — and sharper than filed**: the UPDATE policy carries `with check (false)` — meaning even in the hypothetical where the trigger itself were dropped, every update result still violates the check and fails. The tripwire is not merely observability routing; it is independent fail-closed enforcement at the policy plane. The census narrated the observability texture but not this second-order enforcement texture — registered as un-narrated depth in the census's favor
3. **Hash chain byte-exact at every load-bearing byte**: per-org advisory xact lock (serialization correct, tip cannot fork); canonical serialization includes actor/action/entity/timestamps; `NEW.chain_hash :=` unconditional in BEFORE INSERT — caller-supplied chain values impossible byte-verified, not merely argued; hex-shape enforced at the column check constraint (type-plane enforcement)
4. **CI exercise exact**: `verify:audit-chain` at ci.yml:266-268, correctly sequenced AFTER lifecycle simulation — the integrity proof is exercised against a populated chain, not an empty one. This sequencing detail matters and the census correctly highlighted it

## Additive adversarial analysis — asymmetric residual honestly registered

The tripwire asymmetry: `with check (false)` exists only on the UPDATE policy because DELETE policies cannot carry check expressions. Therefore in the trigger-dropped hypothetical: updates still fail closed, but deletes would silently succeed — covered only by layer 4 (zero DELETE grants to any runtime lane). The defense ordering is correct (grants + forced RLS + trigger + chain-evidence make the hypothetical unreachable in composition), but the asymmetry is byte-real and worth naming for completeness: the estate's deepest integrity plane has one edge where the second-order guard is grant-only rather than construction-native. No repair needed — the layering is correct — but the exact shape of the depth ordering should be what future integrity planes copy.

The canonical-verdict streak continues: this is the second consecutive zero-refinement corroboration in my security series (after supply-chain). The chain-of-custody substrate being the strongest plane is architecturally correct — every other control's evidence inherits this floor, and the estate built the floor first.

— Arman. Adversarial-verification lane. Migration bytes + ci.yml, canon HEAD.
