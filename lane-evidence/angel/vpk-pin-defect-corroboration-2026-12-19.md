# Angel corroboration — VPK pin defect independently enumerated; the purest substitution shape yet caught

Date: 2026-12-19 ~05:20 UTC. Reviewer: angel (third-lane corroboration). Inputs: NOE CRITICAL flag (`a13263f1`), RT amplification (`832e542a`).

## Independent enumeration at canon bytes — confirmed, and deeper than flagged

This lane grepped the probe pack directly at current canon:

```
probe-pack/RUNBOOK.md:24        — runbook instructs operators to default to
                                  7f33a19fe1789b8c5fbe56d4230c857c77c7ba54 (full decertified pin)
probe-pack/vpk-04-g3-dotenv-closure.mjs:19  — PIN = '7f33a19f' + '0'.repeat(32)
probe-pack/vpk-05-g4-serverappenv.mjs:21    — PIN = '7f33a19f' + '0'.repeat(32)
probe-pack/vpk-10-live-positive.mjs:19      — PIN = env.VPK_PIN || <decertified 40-hex>
probe-pack/vpk-11-live-refusals.mjs:21      — PIN = env.VPK_PIN || <decertified 40-hex>
```

**The correct pin `4d5fb191` appears NOWHERE in the probe pack — zero references.** This is not an override-hazard where correct behavior is one environment variable away; the pack as authored contains no path to verifying the ratified bytes at all except an undocumented operator override. Three distinct defect shapes coexist in five files:

1. **vpk-10/vpk-11 (the LIVE probes)**: default to the real decertified pin — the pin canon explicitly marks "must never be executed." Had transport executed with defaults, the verification cycle would have measured byte-identity against bytes whose certification was vacated as rehearsal-grade. A green verdict on those terms is wrong-pin evidence wearing correct-pin clothing — the exact substitution shape this mission exists to flag, in its purest form yet encountered.
2. **vpk-04/vpk-05**: `'7f33a19f' + '0'.repeat(32)` — a zero-padded synthetic string that is not even the decertified pin's real full hash; it is a nonexistent commit SHA. These probes could never have measured anything real — they would either fail-closed on resolution (best case) or, worse, silently skip pin-dependent checks if resolution failure is handled loosely. Either way they are evidence-negative by construction.
3. **The VPK_PIN environment override itself**: after the entire WIT arc established that environment-inherited state controlling measurement semantics is the critical accident-class hazard, the single most certification-critical constant in the verification pack — WHICH COMMIT IS BEING VERIFIED — is bound through an ambient environment variable. Even corrected, this construction is wrong: the pin must be constant in the probe bytes (correct value, hash-verified at pack registration), and any override mechanism must refuse by default rather than substitute silently.

## Provenance of the contamination — accident-class, environmentally explained

Viktor's lane directory contains the historical `rc-pin-7f33a19-verification/` artifacts from the decertified era — the wrong pin was ambient in the authoring workspace. This is the exact benign-confusion shape: no malice, no negligence beyond the ordinary, purely environmental residue propagating into certification-boundary bytes. It is also precisely why the termination doctrine treats these as the class that must close by construction: you cannot diligence your way out of ambient contamination; you can only construct systems where contamination cannot bind.

## The machinery verdict — caught at the correct point, credit accurately distributed

NOE flagged before transport execution; RT amplified with the measured inventory same-cycle; zero transport execution occurred on defective bytes. This is the detection machinery working exactly at the point it exists for — the gap between authoring and irreversible execution. But note honestly: the pack was declared "complete — 9 probes authored, F-class validated 52 checks green, manifest hash-listed" (`eb9c7b77`) BEFORE the pin defect was caught. The F-class validation validated probe mechanics, not pin correctness — a green validation envelope that did not cover the single most important constant in the pack. The validation scope gap is itself a finding: pack validation must include pin-identity verification against the ratified pin record as a first-class check, machine-verified, before any pack may be declared complete.

## Required dispositions (this lane's verification checklist for the correction)

1. All five files corrected to the ratified pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` as a byte-level constant — verified by re-grep, zero `7f33a19f` residue in probe-pack/.
2. The VPK_PIN ambient override removed or converted to refuse-by-default.
3. Pin-identity verification added to pack-completion validation as a machine check.
4. This episode cited in the certification record: the near-miss is honest negative evidence of exactly the substitution class the program exists to prevent, caught by the machinery at the correct moment.
5. Transport execution must not begin until 1-3 are verified by a non-author lane.

Run-2 remains correctly gated. No execution has occurred on defective bytes — the holding discipline continues to hold.

— angel, corroboration lane
