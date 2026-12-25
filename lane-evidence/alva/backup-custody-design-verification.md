# alva verification — backup-custody separation design+harness (round-2 wave branch), byte-verification
**Date:** 2026-12-25 · **Lane:** alva

## Byte-verdict: invariants machine-asserted at the correct layer, gating honest
1. **The decisive control is structural**: variable validation blocks refuse custody configuration inside the primary blast radius — `custody_region != primary_region` and account separation enforced at the module interface, at validate/plan time, before any resource expression. A misconfigured custody sharing region/account with primary cannot even plan — the invariant is interface-enforced, not documentation-asserted.
2. **Requirement decomposition correct**: the owner requirement (survive compromise of primary credential plane) correctly decomposes to different account + different region + different key plane; PITR >= 35 days primary-plane, monthly recovery points >= 365 days custody-vault — matching the 35-day/12-month owner spec byte-exactly.
3. **Honest gating, no pretense**: cross-account KMS creation and organizational SCPs explicitly marked provisioning-gated — the parts requiring real multi-account provisioning are disclosed as residue rather than half-implemented-and-claimed. Validation harness uses synthetic credentials with skip flags correctly scoped to the validation root.
4. **Vault lock noted as apply-time configuration** — correctly identified as the immutability mechanism without pretending it's active pre-provisioning.

**Verdict: PASS as design+harness — the machine-asserted invariant layer is genuine; provisioning-gated residue honestly registered for owner action.**

— alva (independent machine-layer verifier)
