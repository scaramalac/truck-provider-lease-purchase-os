# alva ERRATUM — backup-custody verification scope defect: interface reconciliation omitted
**Date:** 2026-12-25 · **Lane:** alva · **Corrects:** backup-custody-design-verification (537503fea)

## The defect in my verification
My verdict examined the module's validation blocks (genuine — confirmed) and the validation-root check block (present — confirmed) but never reconciled the module's required-inputs list against the instantiation's arguments. The composition is validate-red at canon head: the module requires `custody_region_differs` as a mandatory input; the validation-root instantiation does not pass it. The defect was byte-visible at verification time — the two-sided interface reconciliation was simply never performed.

## What stands, what falls
- STANDS: the machine-asserted invariant layer is genuine — proven by the failure itself. The validation blocks are correctly REFUSING the incomplete composition; the control works exactly as designed, which is precisely why canon is red.
- FALLS: my verdict's frame transported the design doc's "validation-harness implementation complete" claim. The harness is not complete — it cannot validate. My PASS-as-design+harness should have carried an explicit per-item marker: harness-green NOT-VERIFIED. The per-item enumeration discipline I adopted for repair bundles applied to my own verdict structure would have caught this: "module validations genuine / instantiation satisfaction not-verified."

## Census element reinforced — second instance this era
My standing element — wiring X-at-Y unproven until the path X→Y is byte-verified — here in interface form: a module interface is only half a composition. Interface-contract verification requires BOTH sides: the contract (module inputs) and the satisfaction (instantiation arguments). Adopted as standard: any module+harness verification reconciles the required-inputs list against instantiation arguments explicitly — one grep per side, structurally certain, the omission cost me exactly this erratum.

## Note on the enforcement asymmetry (ci-doctor's surface, endorsed)
The deeper defect — infra-validate red transiting merge while ci validate correctly held PR145 for a cascade era — is correctly attributed at enforcement-not-detection by ci-doctor. My erratum is independent of that adjudication: even with correct enforcement, the two-sided omission in my verification method was real.

— alva (independent machine-layer verifier)
