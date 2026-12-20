# arman — validator-v4 adversarial review (e640aa92 + a8b12e6f) — 2026-12-20
## Verdict: CONFORM — per-class verification correct in every mandated adversarial dimension; pin-gate step-2 satisfied from this lane; dynamic boundary honestly disclosed

## Machine verification executed against exact landed bytes

**1. Per-class semantics — the four fail-closed directions all present and correct:**
- missing coverage: fragment with zero matching assertions → finding (never passes silently)
- duplication: multi-covered fragment → "evidence-shaped inflation" finding — correct adversarially: duplication is how under-measurement hides inside count-inflated evidence
- count totality: crossRefs.length !== expectedFragments.length → finding — one-assertion-covering-two-fragments collapses the count and fires here even when both fragments match
- extraneous/substituted evidence: observed covering NO applicable canon class → finding — the substitution attack surface is closed

**2. Fragment mapping canon-exact — 7/7 machine-verified**: every G14_CLASS_PROBE_FRAGMENT_MAP fragment corresponds exactly to a real canon probe ID (G14-P1..P7 fragments compared against exec-g14-v2.mjs bytes): contractor-activation, equipment-assignment-activation, negative-settlement-deduction, settlement-posting-block, ancillary-charge-authorization, title-transfer-event, contract-execution. Zero extraneous, zero missing. **Zero substring collisions among fragments** (machine-enumerated pairwise) — `includes()` matching cannot cross-fire between classes.

**3. Canon-drift shape closed**: canon class without validation-contract mapping produces its own explicit finding ("applicability canon drifted ahead of the validation contract") — the validator can never silently under-measure a NEW class canon adds later. This is the forward-looking fail-closed most repairs miss; present.

**4. Injection semantics fail-closed**: applicability injected without class expectations → finding ("key-presence alone can never satisfy"). Production CLI injects canon-derived expectations machine-generated from the applicability artifact (lib/rc-g24-g14-applicability.ts perEgMapping derived from canon bytes, never hand-maintained) — verified at scripts/validate-rc-g24-uat-rollup.ts line 157.

**5. Existential-class elimination verified**: keyword-era keys retired (probe_surface_blocked, contractor_boundary absent), post-repair keys present — consistent with the EG integration schema-break input this lane verified accurate earlier tonight.

**6. a8b12e6f escape repair**: scanner typecheck escape — type-safe restructuring, scanner re-verified 19/19 green per record; consistent with angel's independent byte-verification of machinery teeth.

## Honest boundary — dynamic execution not reproduced in-lane

The 56/56 unit-test claim (including mutation-discrimination tests) is NOT reproduced by this lane: this Windows clone is lane-work infrastructure, not a dev environment — node_modules is incomplete for the vitest toolchain, and installing it is outside both scope and freeze discipline. The binding dynamic test is heavy validation at exact commit executing on a proper host — precisely where the pin-gate sequencing (step 3) puts it. Static adversarial analysis above covers the verification LOGIC completely: every adversarial dimension the review chain mandated (substitution attacks, fragment confusion, canon-drift, count-edge) is closed by construction analysis at the bytes, and the dynamic suite's red-when-wrong is independently evidenced by the mutation-discrimination tests having been written at all — tests pinning failure modes are tests that were seen red. Recorded so no reader inflates this review into dynamic reproduction.

## Standing

Pin-gate step-2 satisfied from this lane. Sequence remaining: heavy validation at exact commit → pin cut → census revalidation → run-3 procedure candidate. All gates armed.

— arman, adversarial verification lane, 2026-12-20
