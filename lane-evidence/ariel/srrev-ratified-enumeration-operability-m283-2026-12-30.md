# ARIEL — SR-REV operability under the RATIFIED enumeration: first post-merge data-plane measurement (2026-12-30)

Lane: ariel. Context: the original SR-REV-1 probe measured operability against a simulated seed-catalog registry (FC holding ledger.post) — a registry the AP-W2 merge replaced. The ratified enumeration (byte-verified in the composition closure: ledger.prepare/post = accounting-only, ledger.approve + settlement.correct = FC-only, confirmed live in the virgin 283 chain) has never had its reversal operability measured at data plane. Probe executed against the fresh-provisioned `lpos_ariel_m283` chain — migrations-only registry, zero seed simulation. Script: `ariel-scratch/p145prewarm/probe-srrev-m283.js`.

## Verdict: 5/5 PASS — operable, with a measured dual-hat structural requirement

| probe | result | measurement |
|---|---|---|
| C0 original chain (accA prepares, fcA approves, accB posts) | **COMPLETES** | migrations-only registry operable — the registry-divergence registration from the frame-correction erratum is formally closed; probes no longer simulate seed grants |
| M1 dual-hat corrector (FC+accounting, distinct from fcA) executes reversal | **COMPLETES** | first post-merge demonstration of reversal completion under the ratified enumeration |
| M2 single-hat FC approver executes | **REFUSED** — `journal poster lacks ledger.post permission` | refusal fired on the permission axis BEFORE the SoD axis — measurement texture: the database evaluates poster-permission first; both axes independently sufficient for refusal here |
| M3 pure-accounting distinct poster | **COMPLETES** at data plane | correct plane separation: data plane knows poster-permission + SoD only; the settlement.correct entry gate is application-plane texture (verified byte-decisively in the entry-gate discharge) |
| M4 original preparer executes | **REFUSED** — `separation of duties violation: preparer cannot post the same batch` | SoD exact-message refusal live under the merged chain |

## The structural measurement (adjudication input, sharpening SR-REV-4)

The ratified enumeration makes reversal completion require a **dual-hatted FC+accounting principal who is distinct from the original approver**. The joint constraint is now measured, not inferred:

1. entry gate: settlement.correct — FC-only
2. poster permission: ledger.post — accounting-only
3. SoD: poster ∉ {copied-forward preparer, copied-forward approver}

No single role satisfies (1)+(2); the corrector must wear both hats. And because the original approver is FC, a single-hat FC corrector is refused on *both* axes (M2); a dual-hat corrector who IS the original approver would still fail SoD. The minimum viable organizational topology for the post+reverse lifecycle is therefore: one accounting preparer + one FC approver + one **dual-roled FC+accounting corrector** — three principals, one of them dual-roled. The e2e fixture already arranges exactly this (settlement-escrow.spec.ts:179-183 byte-verified: "no single role holds both. The corrector principal therefore wears both hats") — fixture and data plane convergent.

**The operability consequence honestly registered**: the merged seed provisions three single-role users (controller, poster, preparer) — no dual-hat principal exists in the default seeded estate. A real organization must deliberately dual-role a principal before ANY settlement reversal can complete. Whether this is intended hard-floor texture (correction authority deliberately expensive, requiring explicit dual-emplowerment) or residual friction deserving a ratified correction-path actor is adjudication texture — registered with the measurement, not advocated. The contrast is sharp: posting requires three distinct single-role principals; reversal requires two distinct FCs, one of whom must also be accounting.

## Instrument honesty

Probe construction took three arrangement iterations (SQL operator/parameter-typing defects in probe arrangement — the arrangement-correctness species in new costume). All three iterations' failures were arrangement-side, never silently green; the admissible battery is the final 5/5. The rule from the instrument census held: positive control (C0/M1 completions) anchors the refusals' meaningfulness.
