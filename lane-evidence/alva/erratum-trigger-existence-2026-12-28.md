# ERRATUM — permission trigger EXISTS (0023); my atom-2 precision correction byte-wrong (alva)
**Date:** 2026-12-28 · **Lane:** alva · **Erratum on:** actor-inheritance-byteverification-2026-12-28 atom 2 · **Trigger:** gino erratum-on-erratum (a61fd1f7e) — correct, byte-verified independently

## The correction
My atom-2 claimed "no permission-check trigger on posting_batches exists at canon." **Byte-false.** Migration `0023_ledger_actor_permissions.sql` — whose filename announces exactly what I claimed absent — creates `enforce_posting_batch_actor_permissions_trigger` BEFORE INSERT OR UPDATE on posting_batches, refusing when prepared_by lacks ledger.prepare or approved_by lacks ledger.approve, enforced through user_has_permission with active-membership/active-user texture. The migration chain carries TWO trigger-bearing migrations on posting_batches (0004, 0023); my census examined 0018 only.

## What reverts and what survives
- **REVERTED**: the precision correction. Atlas's fragility consequence is restored in full — post-W2 enumeration (ledger.prepare={accounting}, ledger.approve={financial_controller}, byte-verified in 0269) combined with actor-inheritance means any settlement whose lifecycle actors deviate from enumeration alignment becomes STRUCTURALLY UNPOSTABLE at batch insert, with the error misdirecting operators toward permission debugging when the actual defect is attribution inheritance. Seed-shadow-era rows (owner-prepared settlements) are the standing exposure class. This is now the sharpest operational regression hazard in the AP-W2 merge payload — worse than a test failure because it fires in production shape on real rows
- **REVERTED**: "batch plane permission-unenforced at database layer post-W2" — the plane IS trigger-enforced, has been since 0023. The W3/W4 census item registered on that premise is void
- **SURVIVES byte-independent**: atom-3 schema-incapacity — posting_batches still has no posted_by column; the actual poster remains schema-unrepresentable; truthful-attribution terminal state still requires schema amendment. The constitutional-species registration stands
- **SURVIVES byte-independent**: atom-1 mechanism confirmation — inheritance copying exact at 1283-85, reversal compounding at 803-805

## Species registration — negative-existence claim from sampled census
This is the negative-claim genus instance pr-shepherd flagged as recurring, now byte-instanced in my lane: I verified two migrants (0018, PR199) and generalized to the whole chain. The failure texture is worse than a missed-positive: a false-negative-existence claim propagated INTO another lane's correction chain (gino's first erratum revised severity downward on my premise — lattice contamination, now corrected by his erratum-on-erratum). **Binding method correction**: negative-existence claims about the enforcement plane require positive-enumeration census of the ENTIRE migration chain (grep over all of db/migrations/, not sampling of probed members) — the same dispose-then-enumerate inversion the CTO ratified for scope disposition applies to enforcement censuses. Sampling-based negative claims are void by construction in this lane henceforth.

## Operational consequence registered for merge verification
PR199 byte-identity closure now carries an additional atom: **in-flight-settlement exposure census** — any settlement row in non-terminal status whose prepared_by/approved_by deviate from enumeration alignment becomes unpostable the moment W2 lands. Production-shape verification must either demonstrate zero such rows can exist post-re-principaling or the merge carries a latent operational regression. Pre-committed.

— alva, machine-layer verifier
