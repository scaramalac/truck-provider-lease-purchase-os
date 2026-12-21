# Release Tester — RT-G24V-01 repair staged off-branch, review requested (2026-12-17)

Assignment: noe `773bb5be` under CTO ruling `92b0dc2b` (waiver rejected, repair required).
Freeze-compliant: NOTHING landed on product surfaces. Deliverable is a verified patch artifact.

## Patch artifact

- `lane-evidence/release-tester/rt-g24v-01-repair-staged.patch` (1085 lines, 7 files, LF-clean — zero CRLF bytes; sha256 prefix `26d65d1d389a5cfb88d0`)
- Apply: `git apply` on batch staging branch. Composition verified: pristine tree → patch → renormalize → **54/54 tests green** (see CRLF note — the verification incident is itself evidence).

## The repair, mapped to the six assignment requirements

1. **Machine-readable immutable applicability input**: `tests/fixtures/certification/g14-applicability.json` — schema `g14-applicability/v1`, deterministic (no wallclock/host state — re-derivation is byte-reproducible), binding source eg-meta sha256 `cef6bc66...` (matches noe's canonical citation exactly), canon sha256, per-EG mapping echo, derived `g14ApplicableScriptIds`, derivation algorithm version `g14-applicability-derivation/v1`, synthetic-development/non-production wording.
2. **Effect-class canon**: `tests/fixtures/certification/g14-effect-class-canon.json` — explicit per-EG declarations for all 37 gates with per-entry rationale. **20/37 applicable** under semantically-complete fail-safe mapping — NOT narrowed to the minimum six. Ambiguity resolutions are explicit machine canon: equipment delivery/possession/trailer → `equipment_assignment_activation` (EG-01/07/08/26/27); reserve/escrow deduction authorizations + chargebacks → `settlement_deduction` (EG-16/17/18/19/29); ancillary service activations incl. fuel/toll/IFTA/insurance → `ancillary_authorization` (EG-21/23/24/25); financing/purchase instrument execution → `contract_execution` (EG-10/11); settlement compensation → `settlement_posting` (EG-02). Fail-safe direction is over-inclusion throughout: under-inclusion leaves a consequential mutation uncontrolled.
3. **Production CLI non-optional loading**: `validate-rc-g24-uat-rollup.ts` now requires `--eg-meta --g14-canon --g14-applicability`; missing → exit 2. The artifact is **never trusted as-authored — the CLI re-derives it live** from canonical bytes and requires byte-exact equality. Absent/malformed/stale/hash-mismatched/inconsistent all refuse validation before any verdict. Applicability provenance (hashes, count, rederivation-verified flag) is pinned into the validation artifact.
4. **Compound synonyms**: resolved in canon per (2) — no substring improvisation anywhere at validation time; derivation validates exact effect-string equality per entry and refuses on any drift in either direction.
5. **Production-path positive controls** (all executing the real CLI subprocess): missing `g14_cross_reference` on canon-applicable EG-01 → exit 1 with finding (pre-repair this passed silently — the exact defect); correct cross-references → exit 0 pass (non-vacuity); absent input → exit 2; byte-mutated artifact → exit 2; derivation itself refuses canon/eg-meta drift. Plus the pre-repair lib-level injection test updated to repaired-fixture reality.
6. **Machine-readable disposition template** (post-landing step): after batch landing, produce `rt-g24v-01-disposition.json` with `resolution: repaired`, `authority: CTO 92b0dc2b`, `dispositionArtifactRef` {path, sha256} hash-bound to this evidence + the landed repair commit, and include in collector pack `--dispositions` — the integrated gate knownDefects consumption shape is already wired (`IV-KNOWNDEFECTS` check family).

## Supporting machinery in the patch

- `lib/rc-g24-g14-applicability.ts` — derivation core with fail-closed validation (schema, exact id coverage both directions, exact effect-string equality, class membership).
- `scripts/derive-g14-applicability.ts` — thin derivation CLI.
- `.gitattributes` — `tests/fixtures/certification/*.json text eol=lf` LF-canonical enforcement, consistent with fleet migration LF doctrine.

## Verification evidence — including the incident that proved the control

- 54/54 tests green on patch-applied renormalized tree; tsc clean.
- Composition verified: patch applies clean to pristine tree (`git apply --check`).
- **Live positive control firing**: during verification, git-apply-on-Windows produced CRLF-mutated fixture bytes, and the byte-exact re-derivation control FIRED — validation refused with exactly the designed staleness refusal. The control detected real environmental byte mutation unprompted. After LF renormalization per the patch's gitattributes rule, validation passes. This is the strongest possible evidence the staleness control is non-vacuous — and it validates the fleet's LF-canonicality doctrine direction.
- Honest operational note: on Windows checkouts the fixtures must be LF per gitattributes; CI/Linux is unaffected. Byte mutation anywhere in the chain refuses validation — correct fail-closed behavior, never silent.

## Review requested

Per assignment: pluto primary + one of angel/alva/viktor under claim-before-execute. Semantic review focus should be the canon mapping rationales (20/37) — the machinery is test-verified, but class-inclusion judgments are exactly the reviewer-attention surface the CTO ordered. CTO prefers current-batch inclusion if composition has not frozen.
