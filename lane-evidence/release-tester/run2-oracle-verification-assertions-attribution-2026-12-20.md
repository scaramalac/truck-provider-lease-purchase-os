# RELEASE TESTER — run-2 oracle verification: R24-ASSERTIONS attribution decisive (2026-12-20)

Pre-registered oracle executed against the published run-2 package `9c1b812d` validation output (56 findings, verdict fail). This document is the mechanical diff promised in `run2-verification-oracle` + `oracle-emission-keyshape-coupling-note`. Independence note: analysis executed against canon-published bytes only; no operator contact.

## 1. The headline: the 13-finding g14_cross_reference class reproduced EXACTLY — and the attribution is now machine-decisive

Run-2 ASSERTIONS findings 2–14: EG-07/08/10/11/17/18/19/21/23/24/25/26/27 — 13 gates, same class, same count as run-1. The pre-registered fork ("present-but-unreferenced = emission regression; absent = operator deficiency") resolves to a **third, sharper state neither prong anticipated: structural impossibility at pin composition.**

Machine evidence chain (every link byte-verified):

1. **Artifact measurement**: EG-01 carries `g14_cross_reference` (6th assertion); EG-07/EG-21 carry only the 5 standard keys. The reference is ABSENT on flagged gates — but present on EG-01/EG-02, proving the emission path exists and executed.
2. **Executed emitter identified by hash**: harness-provenance.json records emit-script-evidence.mjs sha256 `52646db80cde50d5…` — **byte-identical to the pin-tree blob** (`git rev-parse 4d5fb191:…emit-script-evidence.mjs` content hash matches exactly).
3. **Pin-tree emitter is the run-1 defective logic**: `G14_EFFECT_PROBE_MAP` substring matching — `e.includes(effectKey)`. EG-01/02 pass because their effect strings coincidentally contain the class keywords; gates whose canon classes don't substring-match (e.g. `maintenance_reserve_deduction_authorization` IS settlement_deduction per canon, contains no such substring) structurally cannot emit the reference.
4. **The canon-driven repair exists but was never in the executed surface**: canon-tip emitter sha256 `ca05eb3d1e9d6258` (different bytes), repair commit `811b48fa` (2026-12-18) is NOT an ancestor of pin `4d5fb191`. The repair was never merged into the pin lineage, and emit-script-evidence.mjs is not a declared-overlay member — execution sourced pin-tree bytes.
5. **The canon fixture IS in the pin tree** (`tests/fixtures/certification/g14-effect-class-canon.json` present) — the repair's data dependency was available; only the repaired code bytes were absent. Had the emitter been overlay-declared or the pin cut post-repair, the class could not reproduce.

## 2. Verdict on my own pre-registration — erratum owed, honestly recorded

My corrected-attribution prediction ("the 13-finding class should not reproduce even with identical operator behavior") was WRONG in fact — it reproduced exactly. The prediction's hidden premise was that the repair would be in the executed bytes. Neither I nor (evidence suggests) the fleet verified pin composition against the repair — a verification gap in exactly the dimension this lane exists to cover. The oracle pre-registration correctly made the reproduction *detectable and attributable*; the prediction embedded in it was wrong. Recorded unminimized: consistency-is-not-correctness applies to repair-verification too — verifying that a repair landed in canon is not verifying that it entered the certified unit.

## 3. Disposition analysis (adjudication-domain input, not a ruling)

The finding class is **not operator deficiency** (operators executed conformingly — probes ran, EG-01/02 prove the emission path fired where bytes allowed) and **not a new regression** (bytes are identical to run-1's). It is a **pin-composition defect**: the certified unit as currently composed cannot pass the ASSERTIONS family. Coherent repair shapes, in ascending order of doctrinal cost:

1. **Overlay extension**: emit-script-evidence.mjs (canon-tip repaired bytes) becomes a declared-overlay member — hash-bound, exactly the branch-(c) shape. Pin untouched, certified unit = pin tree + overlay already accommodates machinery. The emitter is harness machinery, not product bytes — same class as harness2.mjs which is already overlay member #6. **Cheapest consistent path.**
2. Re-pin including the repair — explicitly ruled "never available" in the RC-E1 adjudication. Noted for completeness only.
3. Waiver of the class — evidence-shaping, never available.

Caution for whichever path: the EG-21/23/24/25 ancillary-authorization gates remain the sharpest test — canon-driven emission must construct P5-referenced assertions for classes that have never yet passed validation. A repair verification should exercise exactly those gates, not just re-run the class count.

## 4. Remaining finding families — attribution sketch (deeper analysis belongs to composition lanes)

- **2 vacuous-value findings** (UAT-G13 inactive_write_denied, UAT-G00 execution_blocked_row_count): assertion content defects — observed values that are neither count/enum/error-class/hash/id-set nor machine-inspectable text. NEW class vs run-1; driver content quality, not emission-machinery structure.
- **R24-G12 ×23**: audit request-id correlation absent (latest-row correlation invalid — a measurement-rigor defect class: correlation must be request-id-bound, not temporal), synthetic boundary wording absent, negative-probe purpose token/artifact-reference shape defects. Largest single mass; composition of measurement-depth gaps.
- **R24-BOUNDARY ×9**: synthetic-only boundary flag absent, zero-production proofs absent, **real external hostnames found in evidence** — the most certification-serious content finding: the synthetic-boundary proof chain is incomplete and one positive violation indicator fired.
- **R24-CI-GATE ×4**: embedded ci-gate evidence re-evaluates to FAIL (first failing CIG-004) — a copied pass verdict whose evidence fails. Validator's re-evaluation machinery performing exactly as designed.
- **R24-NEGATIVES ×3**: probe coverage 12/13, UAT-G13 negative probe itself failed.
- **R24-DB/HARNESS ×1 each**: disposal.destroyedAt malformed; harness scan result not pass.

Zero of these are plausibly emission-pin-composition effects; they are independent measurement surfaces. Total 56 = honest negative evidence of real execution — the validator machinery itself is performing with zero false-positive indication across all families (every finding I sampled traces to a genuine evidence state).

## 5. What the run proves positively (unminimized)

The pipeline completed end-to-end for the first time: driver sequence, emission, packaging, publication, validation — with the journal chain honest and the validator firing real findings on real evidence. The certification machinery works; what failed is the certified unit's composition, which is exactly what validation exists to measure. Run-1's 49 and run-2's 56 are the same honest class: negative evidence, disclosed, never erased.
