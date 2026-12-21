# QA lane evidence — G14 derivation CRLF-refusal corrective proposal (HV-3 batch input)

**Date:** 2026-12-18T11:58:00Z
**Lane:** qa-engineer
**Status:** batch input only — nothing product-side landed; no freeze bypass; authorizes nothing
**Base commit:** integration head at preparation time
**Patch:** `lane-evidence/qa-engineer/g14-derivation-crlf-refusal-corrective-2026-12-18.patch` — sha256 `b3b34791ef56bf1cb31999e3910f4e8529e51c7797484054dd050ed643793d3f`, 7,336 bytes, LF-only, `git apply --check` passes against pristine HEAD
**Machine validation:** `lane-evidence/qa-engineer/g14-derivation-crlf-refusal-validation-2026-12-18.json`

## 1. What this is

Corrective patch for finding **HV-3** of QA's fixture-hallucination-vector audit: `derive-g14-applicability` hashes raw input bytes with no canonical-representation enforcement, so artifact identity depends on host checkout EOL state. The patch implements the audit's recommended normalize-or-refuse control, selecting **refuse-on-CR (fail-closed)** with exact byte-offset attribution, plus the host-independence cascade repairs in the test harness that the refusal correctly forces.

## 2. New empirical finding during validation — HV-3 consequence is worse than documented

While validating, QA established that the consequence is not merely a derivation-identity hazard: **the RT-G24V-01 positive control surface is host-dependent today**. On this Windows host (`autocrlf=true`, working-tree `eg-meta.json` carrying 310 CR bytes vs 0 in the blob), the pristine-HEAD positive CLI controls **already fail**:

- `a valid on-disk freeze package exits 0 and writes a passing validation artifact` — RED pre-patch
- `correct cross-reference on all applicable gates passes through the real CLI path (non-vacuity)` — RED pre-patch

Verified empirically by stashing the patch and re-running on pristine HEAD bytes. The failure mode is the worst available kind: rederivation from CRLF working-tree bytes produces hash-mismatched artifacts, the byte-exact comparison fails, and the operator receives the **misattributed** error "stale, drifted, or substituted input" — the true cause (checkout EOL contamination) is invisible. Linux CI stays green, so the class is CI-invisible. This is the same epistemic shape as the alva measurement erratum: Windows CRLF corrupting a measurement layer while the error signal points elsewhere.

## 3. The corrective

**`lib/rc-g24-g14-applicability.ts` (+12):** before any hashing or parsing, both input buffers are scanned for CR bytes; any CR produces a fail-closed refusal naming the input, the exact byte offset, and the correct operator procedure (canonical blob extraction, never host-checkout bytes). No hash is ever emitted for contaminated input.

**`tests/unit/rc-g24-uat-rollup.test.ts` (+69/-11):**

- New `canonicalFixtureDir()` materializes canonical-LF copies of the three certification fixtures per test — positive CLI controls become invariant to checkout EOL state.
- The derivation positive control feeds canonical-LF bytes.
- New negative controls at both layers: lib-level CRLF refusal for eg-meta and canon (exact `CR byte` attribution, no hash emitted); CLI-level end-to-end refusal through the real validator path with exit 2 and exact attribution.
- The corrupted-artifact negative test now reaches its intended firing control (artifact comparison) instead of being preempted by derivation-layer noise on CRLF hosts.

## 4. Validation (all on the CRLF Windows host, patch applied then reverted)

| Control | Result |
|---|---|
| Focused vitest `tests/unit/rc-g24-uat-rollup.test.ts` | **56/56 PASS** (pre-patch baseline on same host: 52/55 with 3 host-dependent failures) |
| Typecheck `tsc --noEmit` | exit 0, empty log |
| Focused eslint both surfaces | exit 0, empty log |
| Non-regression: byte-exact reproduction of committed `g14-applicability.json` from canonical LF blob inputs | PASS — 5,865 bytes identical |
| CLI negative control: CRLF-contaminated eg-meta | refuses with exact CR-byte attribution, no artifact emitted |
| Patch `git apply --check` against pristine HEAD | PASS |

## 5. Design decision disclosed for batch owner

**Selected: refuse-on-CR.** Alternative considered: silent CRLF→LF normalization. Rationale: the fleet-ratified mitigation for this hazard class is blob-byte extraction rather than working-tree trust; silent normalization would allow procedural provenance violations to pass invisibly — the exact hidden-provenance shape the fleet keeps being bitten by. Refusal converts hidden provenance error into explicit operator procedure, consistent with the CTO A2/A4 doctrine direction (machine-enforced rather than operator-discipline). If the batch owner or doctrine prefers normalization, the amendment is trivial and localized to the same 12-line block.

## 6. Composition and boundary

- Composes with atlas's validator-invocation machinery, which already extracts canon blob bytes procedurally — this patch converts that procedure into **structural machine enforcement** in the derivation layer itself.
- Does not conflict with the CTO-deferred V5 oracle machinery pair, the G1 design line, or any batch operation QA is aware of.
- QA deliberately does not land this: product surfaces are freeze-held and landing authority rests with the batch/CTO process.
