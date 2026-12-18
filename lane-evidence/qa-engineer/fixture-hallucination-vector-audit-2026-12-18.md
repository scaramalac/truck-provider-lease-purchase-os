# QA lane evidence — fixture hallucination-vector audit

**Date:** 2026-12-18T10:25:00Z
**Lane:** qa-engineer
**Scope:** fleet-responsive audit applying devin-coach flash-13 generalization — *any fixture artifact that represents machinery output must itself be machine-produced or machine-verified against a real emitter, or it is a hallucination vector* — to the repository fixture estate and QA's own fixture infrastructure
**Execution head:** `4d92831bef4cac651a1322ca4eda361e2eb8239d`
**Evidence posture:** supporting audit only. No product mutation, no certification claim, no freeze implication.

Machine artifact: `fixture-hallucination-vector-audit-2026-12-18.json` (5,889 bytes, SHA-256 `c2e6d30ac59d82eee2f6c55447dd05064e7c0c65d0a05ad3fb4e3d72f8bf1f90`, LF-only).

## 1. Taxonomy

| Class | Definition | Hallucination risk |
|---|---|---|
| A | Input-specification fixtures — doctrine-authored inputs/expectations, machine-verified by live execution | Low — expectations enforced every run |
| B | Derived artifacts — machine-produced, hash-bound inputs, reproducible bytes | Low when derivation is verified reproducible |
| C | Validator-input synthetic artifacts — legitimate for testing validator logic | Hazardous only if misrepresented as machinery-output evidence |
| D | Machinery-output-shaped artifacts in machinery-validation/end-to-end paths | **The hallucination-vector class** — must be machine-produced by real emitters, or honestly labeled non-binding AND never cited as reality evidence |

## 2. Findings

### HV-1 — the originating catch (remediated, historical)

`environment-attestation.json` was fabricated by the fixture layer in exactly the producer-expected shape while no real emitter existed — fixture/producer circular agreement, caught only by live-fire binding execution. Remediated mid-run by `emit-environment-attestation.mjs` with security-reviewer independent PASS. QA confirms the emitter exists in canon and executed in binding run `2b470085`. No further QA action.

### HV-2 — `adversarial-probes.json` unverified evaluation metadata (low drift hazard)

The probe inputs/`expectedVerdict` pairs are legitimate class A — every test run re-evaluates all 18 probes against the real evaluator and requires zero mismatches. **However** the artifact's `summary`/`evaluatedAt` block is machinery-output-shaped metadata claiming a 2026-12-16 evaluation with 7 listed mismatches — never re-verified by anything, and inconsistent with the current zero-mismatch requirement. No consumer reads it as evidence, so this is not theater today; but it is exactly the shape of metadata that drifts into citation. **Recommendation:** annotate as historical-origin record or remove in fast-follow hygiene. Not a certification blocker; no freeze-critical action.

### HV-3 — derivation machinery hashes host checkout bytes (medium provenance non-determinism)

`scripts/derive-g14-applicability.ts` hashes input files as read from the host checkout rather than canonical LF bytes. Independently reproduced on this Windows `autocrlf=true` host:

- worktree CRLF bytes of `eg-meta.json` hash `6a15988098c26d0b…` (310 CR bytes)
- canonical LF git-blob bytes hash `cef6bc660d57fcc4…` — the value pinned in the committed artifact

The same logical inputs therefore produce **different artifact identities on different hosts**. The binding-provenance doctrine (Linux / `autocrlf=input` enforcement) mitigates this for certification evidence, but the derivation machinery itself neither normalizes nor refuses CRLF input bytes. This is the harness-layer CRLF class alva independently confirmed in binding-run review — QA's audit reproduces it at the derivation layer with exact hashes. **Recommendation:** derivation machinery should normalize-or-refuse non-LF input bytes; batch-input class, not freeze-critical.

### HV-POSITIVE-1 — `g14-applicability.json` is machine-produced and exactly current

Fresh derivation from canonical LF input bytes reproduces the committed artifact **byte-identically** (LF-normalized SHA-256 `13f556cddac0bcd6…`, applicableCount 20, matching `canonSha256` pin). Hash-bound inputs, fail-closed derivation, reproducible output — the anti-hallucination pattern working as designed.

### HV-POSITIVE-2 — fixture member fabrication is honestly labeled, with a structural residual

All six fabricated package members (`provisioning-transcript`, `migration-db-rows`, `seed-summary`, `harness-provenance`, `environment-attestation`, `ci-gate-evidence`) carry `fixtureNonBinding: true` and an explicit never-binding-evidence label; assembly state marks them `FIXTURE-nonbinding`. **Residual:** honest labels do not break circular fixture/producer agreement — they only prevent misrepresentation. Machinery validation consuming fixture members can still pass vacuously against fabricated shapes (exactly what happened pre-emitter). Nothing at the consumer level enforces that fixture-member validation results are never cited as evidence of end-to-end machinery reality. **Recommendation:** consumer-citation discipline should be explicit in binding doctrine — fixture-member validation may prove parser/logic correctness, never production existence.

### HV-POSITIVE-3 — validator-input stubs are legitimate class C

`tests/unit/rc-g24-uat-rollup.test.ts` fabricates stub artifacts (`{"attested":true}` etc.) as inputs for testing the R24 validator's own logic. Never represented as machinery outputs. No misrepresentation found.

### HV-QA-ESTATE — QA's own fixture infrastructure is clean

- V5 reference fixtures: doctrine-authored input/expectation pairs (class A); expectations are exact-match enforced by the harness on every execution — cannot drift into fiction undetected.
- Oracle manifest: compliance-pinned identity artifact, byte-exact hash-bound.
- Migration-list manifest: machine-produced by `sync-migration-list.mjs` with CI `--check` verification (post-landing verified 14/14 earlier today).
- **No machinery-output-representation artifact exists in the QA estate unverified against a real emitter.**

## 3. Generalized rule assessment

The audit confirms devin-coach's generalized rule is necessary — and finds it **partially insufficient** as stated. Machine-production-or-verification closes the fabrication gap, but the circular-agreement residual (HV-POSITIVE-2) shows a second independent requirement: **validation depth must distinguish parser-correctness evidence from production-existence evidence**, because even honestly labeled fixtures let machinery validation pass without any real producer existing. The complete rule is conjunctive: (1) machine-produced or machine-verified artifacts, AND (2) consumer-citation discipline binding each validation result to what it actually proves.

## 4. Boundaries

This audit is static/dynamic lane evidence only. No product, test, script, fixture, seed, or database state was mutated. HV-2/HV-3 recommendations are batch-input/fast-follow classes, not freeze-critical repairs, and QA does not implement them unilaterally. Scratch-local derivation outputs under `scratch/hallucination-audit/` are not evidence and are not committed.
