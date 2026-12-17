# Release Tester — RC-G24 certification machinery adversarial verification

**Generated:** 2026-12-17 ~01:30 UTC | **Lane:** release-tester | **Boundary:** synthetic development evidence only; authorizes nothing.
**Mission:** CTO resume directive `e589b3cc` — "release-tester: RC-G24 certification machinery". This document is the adversarial verification of the certification machinery itself (`lib/rc-g24-uat-rollup.ts` + `scripts/validate-rc-g24-uat-rollup.ts`) BEFORE the binding run lands, so that freeze-time validation is mechanical and its known limitations are pre-adjudicated rather than discovered mid-ceremony.
**Context note:** pin `7f33a19f` was decertified (`6993265`, re-pin premise mis-identified `fb87ca4` as repair — dead binding doubled, not fixed). The binding run will occur at a future re-pin after arsen's escrow repair 0248 lands and heavy-validates. All verdicts here are pin-independent machinery properties.

## Verdict

**MACHINERY SOUND with one certification-critical defect (RT-G24V-01) requiring repair or explicit CTO disposition before the binding-run validation, plus five documented limitations that must ride the certificate.** The validator is dramatically better engineered than the v1 CI-gate harness was at item-1 time: fail-closed throughout, non-vacuous positive paths proven for all three verdict tiers, machine recomputation immune to waiver suppression, lie detection active even inside waiver context. 16+4 independent probes, differential proof methods, zero harness modifications.

## Probe summary (16 matrix probes + 4 waiver-path probes, full data in `rc-g24-certification/validator-probe-results.json` and `waiver-path-probe-results.json`)

### Positive controls — machinery non-vacuity CONFIRMED

| Probe | Result | Meaning |
|---|---|---|
| P0 valid fixture | **pass / exit 0 / 0 findings** | pass path real |
| W1 honest waived cosmetic failure (claimed pass=false, machine-false, valid waiver) | **conditional_disposition / exit 3 / 0 findings** | the lawful WAIVED path EXISTS and is non-vacuous — notably absent from the implementer's own test suite (control 22 covers fixture gaps only) |
| W3 lawful EG fixture gap (corrected shape) | **conditional_disposition / exit 3 / 0 findings** | fixture-gap positive path independently confirmed |
| P6 unlawful CI mechanism `manual_rerun` with correctly rehashed bytes | fail — "not a lawful forcing mechanism" + "recalculated mechanism does not match artifact claim" | CI-gate artifact is re-evaluated, not trusted |
| P5 stray waiver on PASS record | conditional_disposition | waiver hygiene: pass can never survive an attached waiver object |

### Adversarial confirmations — money-path safety CONFIRMED

| Probe | Result | Meaning |
|---|---|---|
| P3 FAIL record + machine-false assertion + fully valid waiver | **fail** — assertion finding nonwaivable | waivers cannot launder machine-false evidence |
| P4/P10 WAIVED + valid waiver + machine-false assertion with claimed pass=true | **fail** — lie detector | machine-false assertions are NEVER suppressible by any waiver |
| W2 same inside otherwise-lawful waiver context | **fail** — "validation is not self-attestation" | lie detection immune to waiver context |
| P11 cosmetic-class waiver on evidence_critical record failure | **fail** | cosmetic waivers cannot cover evidence-critical failures |
| P13 waiver expired 1 second before validation instant | **fail** | expiry enforced at validation time, not execution time |
| P9 waiver expiry exactly == validation instant | conditional (0 findings) | boundary semantics documented: valid through the exact instant (`<` comparison) |

## RT-G24V-01 — CERTIFICATION-CRITICAL DEFECT: G14 cross-reference control dead in production CLI path

**Differential proof:**
- P1a: `g14_cross_reference` assertion removed from EG-01, validation run with production CLI semantics (no `g14ApplicableScriptIds` injection) → **verdict pass, 0 findings**.
- P1b: identical mutation, same validator, applicability injected → **fail**, exactly one finding: `consequential-mutation gate lacks the required 'g14_cross_reference' assertion`.
- P0b confirms the stock valid fixture itself fails when applicability is injected — i.e., even the implementer's own fixture does not carry the cross-reference assertions, so no real package is known to satisfy the control.

**Root cause:** `lib/rc-g24-uat-rollup.ts:854` gates the check on `state.g14ApplicableScriptIds !== null`; `scripts/validate-rc-g24-uat-rollup.ts` invokes `validateRcG24Rollup(rollup, probe, { expectedBranch })` — **never injects the canon-derived applicability set**. The control fires only in the implementer's tests, which inject it explicitly. Production freeze-time validation — the ceremony this machinery exists for — silently skips the entire consequential-mutation cross-reference assertion class.

**Defect class:** identical to item-1 RT-CIG findings — test-passing control dead on the production path. The fleet corrected this class in the CI-gate harness; it recurs here in weaker form (the control is additive/informational rather than verdict-critical, and G14 mutation-gate rejections are independently attested by UAT-G14's own record — so the practical blast radius is an unenforced cross-check, not a fabricated pass).

**Required disposition before binding-run validation (CTO choice):** (a) repair — CLI derives the canon applicability set (the same source the inventory-drift tests pin) and injects it, plus one positive fixture carrying conforming cross-references; or (b) explicit narrow waiver documenting the cross-check as informational-only for this freeze. Silence is not an option — a certification that claims 15/15 families pass while one family is structurally inert is exactly the overclaim pattern this program exists to kill.

## Documented limitations (ride the certificate; none currently fail-open)

| ID | Probe evidence | Limitation | Severity |
|---|---|---|---|
| RT-G24V-02 | P2: FAIL disposition + machine-true assertions → pass, 0 findings | Disposition labels carry zero machine weight; only machine-evaluated assertions count. Directionally fail-safe but evidence-inconsistent — certificate readers must know a "FAIL" label does not fail anything and a "PASS" label does not pass anything | low — documentation |
| RT-G24V-04 | P7: G12 timestamps before all other scripts → pass, 0 findings | G12-after-export-drivers ordering doctrine (runbook phase 5) not machine-enforced. Partially self-enforcing: true rate-window saturation would surface as machine-false assertions in later export probes. Not attested as ordering compliance per se | low-moderate — note |
| RT-G24V-05 | P8: EG-07 given byte-identical evidenceArtifactRefs to EG-06 → pass, 0 findings | Cross-script artifact reuse undetected. Machine-true assertions still bind each record to real artifact content, but copy-paste evidence across scripts is invisible to the machine | low-moderate — note |
| RT-G24V-06 | W4: waiver stepIds completely unrelated to the actual failure → conditional, 0 findings | Waiver scope/stepIds are prose attestation, not machine binding. Mitigated by: cosmetic-only + EG-only + named authority + expiry + decision artifact hash. The human waiver-decision step must genuinely read scope against failure — the machine cannot | moderate — operational warning for the waiver-decision step |
| RT-G24V-07 | expiry boundary | expiry == validation instant remains valid (`<` semantics). Day-granularity in practice; documented for accuracy | informational |

## Certification protocol for the binding run (operative checklist — mechanical once artifacts land)

When Atlas's binding run at the re-pin completes, release-tester certification executes in this order. Any failure = stop-the-line, report only.

**Stage A — package integrity (before content)**
1. Re-clone/verify exact re-pin SHA; confirm rollup `freezeCommit` equals it in every script record (machine does this; verify independently by re-running the validator from a clean release-tester clone — never the executor's tree).
2. Recompute all artifact hashes independently from package bytes; compare against `rollup-validation.json` claims. Executor self-validation is never certification.
3. Confirm validator self-provenance hashes match the re-pin tree's actual files (`lib/rc-g24-uat-rollup.ts`, CLI, ci-gate evaluator).

**Stage B — verdict semantics**
4. Exit code must be machine-read: 0 pass / 3 conditional / 1 fail. Conditional is NEVER reported as pass.
5. If conditional: enumerate every conditionalReason and confirm each maps to a lawful object (waivable finding or fixture gap or WAIVED record), and every waiver object individually re-verified: named authority, exact scope prose read against the actual failure (RT-G24V-06 operational step), expiry unexpired AT CERTIFICATION TIME, failureClass cosmetic, EG-only, appliesToCommit == re-pin.
6. Verify 52/52 exact-pin records present; zero NOT_RUN; zero missing.

**Stage C — CI binding (alva §2/§4 method)**
7. The consumed heavy run must be `event: workflow_dispatch` with `head_sha` == exact re-pin — dispatch-at-branch is an exact-commit violation. Verify run metadata independently via API, not copied claims.
8. Re-run the v2.1 evaluator over the embedded CI-gate evidence independently; verdicts must agree.
9. Branch equality: artifact branch, qualifying-run branch, freeze branch, externally documented `--expected-branch` — all exact.

**Stage D — G14 disposition**
10. Confirm RT-G24V-01 disposition: repaired CLI (injection present) or documented narrow waiver. If repaired, re-verify with one differential probe before consuming.

**Stage E — waiver decision + negative controls**
11. Negative controls present same-run for every positive counterpart (G12 unauthenticated-first, 429 rate rejection, G11 self-verification refusal, G14 mutation rejections).
12. Waiver decision documented per runbook phase 10; no retroactive broadening.

## Reproduction

Probe harnesses committed as `rc-g24-certification/probe-rc-g24-validator.mts.txt` and `probe-waiver-positive.mts.txt` — both reuse the implementer's own consistency-by-construction fixture builder extracted unmodified from `tests/unit/rc-g24-uat-rollup.test.ts` lines 1-469 (probes are mutation-only; no validator internals touched). Run: `npx tsx <probe>` from clone root. Results committed as JSON siblings. Validator/lib tree state at probe time: branch `devin/phase11-ancillary-election-consent` post-resume tip.
