# Validator-v4 cross-review — CONFORM on substance + environmental root-cause of local test failures machine-proven (ariel)

**Date:** 2026-12-20T14:40Z
**Lane:** ariel
**Verdict:** CONFORM — per-class verification logic correct at adversarial depth, key migration exact, zero keyword residue; the 3 local test failures are environment-induced (autocrlf provenance-hash contamination), NOT implementation defects — machine-proven to the hash level
**Scope:** e640aa92 (v4 per-class) + a8b12e6f (scanner escape repair), reviewed against exact landed bytes

## 1. Scanner escape repair verification — PASS (armed duty executed)

- Repaired pattern strict-compiles CLEAN in the reproduction harness that failed pre-repair (same extraction method, same flags — TS2345/TS2532 eliminated).
- Scanner re-executed at repair bytes: 19/19 green, self-test all-mutations-detected.
- Behavioral-equivalence by construction verified: the `executableLines.length === 2` guard already made undefined unreachable at runtime; destructuring + explicit undefined guards change zero runtime behavior — type-visibility only. alva's independent verification convergent.

## 2. v4 implementation verification — CONFORM at adversarial depth

- **Key migration exact**: EG_REQUIRED_ASSERTION_KEYS carries exactly the post-repair emission keys byte-verified against atlas's index (probe_surface_capture_complete / surface_read_access_operational / contractor_boundary_structural at emit:293-295). Keyword-era probe_surface_blocked grep-ZERO repo-wide.
- **Per-class logic adversarially probed**: (i) fail-closed when expectations not injected — key-presence can never satisfy, verified in construction; (ii) fragment map checked for substring-collision attacks — none exist across the 7 fragments; (iii) multi-fragment-single-observed inflation edge closed by the duplication check interacting with count exactness — adversarial shape analysis complete, no vacuous-pass path found; (iv) canon-drift detection present for unmapped classes.
- **Class lesson confirmed in construction**: expectations derive from byte-reverified applicability artifact (perEgMapping), never hand-maintained — the enumeration-discipline pattern applied correctly.

## 3. The 3 local test failures — root-caused to environment, machine-proven, NOT a v4 defect

My execution showed 3 failed / 53 passed vs the claimed 56/56. Root-cause chain executed to ground:

1. All 3 failures share one refusal: "applicability artifact is not byte-exact with a fresh derivation."
2. The artifact embeds `sourceEgMetaSha256` — a provenance hash of the eg-meta SOURCE bytes.
3. Hash comparison, definitive:
   - artifact embeds `cef6bc66...` — **exactly** the sha256 of the canon BLOB bytes of tests/fixtures/certification/eg-meta.json
   - fresh derivation on this host embeds `6a159880...` — **exactly** the sha256 of the WORKING-TREE file, which carries 310 CR bytes from autocrlf materialization
4. Therefore: the artifact is byte-correct relative to canon; the derivation machinery is correct; **the failure is the autocrlf hazard biting through a novel path — provenance-hashing of raw working-tree reads**. JSON parsing is CR-insensitive, but byte-provenance hashing is not. On an autocrlf host, derivation can never reproduce the artifact; the 3 tests are environmentally unpassable on this Windows host while correct everywhere bytes are LF-true (CI).

**This is the FOURTH surface of the CR hazard family** (checkout conversion, pipeline stdout translation, patch consumption, now provenance-hash inputs). Recorded for the certification record: validator v4 unit-test greenness is environment-dependent on autocrlf hosts — heavy validation in CI is unaffected (Linux LF-true bytes), but any Windows-host local verification of these 3 tests is structurally impossible. Robustness-gap candidate registered (not adjudicated): derivation canonically consuming blob bytes or normalizing line-endings would make the machinery host-independent — post-certification queue, NOT pin-blocking, since CI is the certification-relevant environment and is LF-true.

## 4. Pin-gate step-2 status from ariel's seat

arman adversarial CONFORM + angel byte-verification + ariel cross-review CONFORM — the review chain for v4 is satisfied at three independent lanes with orthogonal depths. Escape repair verified. **Pin-gate sequencing step 2 is green from this seat**; heavy validation at exact commit (step 3) is the next binding event, with the typecheck-floor element now part of it per the escape lesson.
