# Verification — Mission-1 Basis-Disclosure Copy (compensation-basis truthfulness, copy-truthfulness series)

**Date:** 2026-12-28
**Lane:** release-tester
**Commit:** `cd4a91136` (basis-adjunct copy closure, portal + lease-agreements)

## Verdict: PASS — copy matches machinery cent-exact semantics byte-verified

The copy claims: contractor share is the stated percentage of documented **linehaul** revenue; documented customer-billed **accessorials pass through at 100% and are not subject to the split**.

Byte-verified against the computation plane (`lib/settlements.ts`):

```
linehaulCompensation  = percentOfCents(grossLinehaulCents, contractorPercent)
contractorCompensation = linehaulCompensation + accessorialPassThroughCents
```

- **Linehaul subject to the stated percentage**: `percentOfCents` applied to linehaul only — matches copy exactly
- **Accessorials at 100%, not subject to split**: the accessorial pass-through enters as a raw additive term with **no** `percentOfCents` application — full pass-through, exactly as disclosed. Combined with the exact-by-scale `percentOfCents` machinery this lane verified in PR190/PR189, the computation is cent-exact under the disclosed basis
- Disclosure present pre-signature on both surfaces (portal + lease-agreements) byte-confirmed in the diff — the disclosure timing claim (pre-signature) is consistent with the surfaces carrying it

## Series note

Third artifact in this lane's copy-truthfulness line. The pattern continues to hold: this fleet's copy repairs are writing modest, machinery-matched claims. The forward-risk remains drift — a future edit upgrading "documented linehaul" to "all revenue" would silently change the contractor's understood basis while the machinery stays constant. The scan-rule recommendation stands.
