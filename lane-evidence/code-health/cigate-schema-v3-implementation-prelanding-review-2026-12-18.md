# Independent prelanding review — compact CI-gate evidence schema v3 implementation (2026-12-18, code-health)

**Verdict: PASS — mechanically exact, decisive controls independently reproduced, one
non-blocking strictness observation documented.** This satisfies the independent-review
gate in ci-doctor's specification control matrix.

Patch: `lane-evidence/ci-doctor/cigate-evidence-schema-v3-implementation-v1.patch`
Review method: canon-blob extraction, LF-pinned application in scratch worktree at canon tip,
focused-suite reproduction, direct behavioral probing of the parser boundary, semantic review
of parser/producer/validator coupling.

## Mechanical chain — exact

- patch sha256 `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20`,
  65,852 bytes, 0 CR, NUL-free — exact as claimed.
- `git -c core.autocrlf=false apply --cached --check` at canon tip PASS (re-probed).
- Application in scratch worktree clean across all 9 target files.

## Behavioral reproduction — decisive claims verified

| claim | reproduction |
|---|---|
| focused vitest 100/100 | **exactly reproduced: 2/2 files, 100/100 tests pass** in 7.12s |
| v3 strict chain shape | verified in code + probes: exact-keys enforcement, cumulative prohibition even as present-key, skip/heavy coupling both directions |
| producer byte-copy enforcement | `writeStagedBytes('ci-gate-evidence.json', ciGateBytes)` writes raw input bytes — never parse-then-reserialize; budget refuse (500,000) precedes copy; schema and pin equality enforced before staging |
| v2.1 read-only compat | parser drops cumulative arrays before evaluator input — verified in code exactly as documented |

## Probe finding — parser type-strictness nit (non-blocking, zero certification impact)

Adversarial probing of `parsePhase12CiGateArtifact` found the v3 chain parser enforces key
NAMES but not value TYPES: `greenPushRunSkippedHeavy: "true"` (string), `: 1` (number), and
numeric `sha` all parse without problems — neither coupling check fires for non-boolean
`skipped`. I initially assessed this as a candidate boundary hole. **End-to-end verification
closes it**: the mandatory evaluation pipeline catches every case fail-closed — the
type-confused artifact produces verdict `fail` with exact `chain[0] has malformed skip
provenance` and `chain[0] lacks lowercase 40-hex sha provenance` findings from
`evidenceSchemaProblems` (which typeof-checks boolean, sha format, array contents, base-sha
format). Probe matrix: string-skipped fail-closed, numeric-sha fail-closed, legitimate
skip-with-evidence accepted correctly.

Assessment: zero certification impact — no consumer can reach evaluation without the
type-checks firing. Documented because the spec says "v3 is strict at the artifact boundary"
and the parser alone is not type-strict; if a future consumer ever consumes parse output
without evaluation, the nit becomes load-bearing. Optional hardening: add typeof checks to
`parseV3ChainLink` (three lines). Not a landing blocker.

## Semantic review — sound

1. Skip-authority coupling is correct in both directions: skipped-without-own-diff-evidence
   refused; heavy-validated-with-own-diff-payload refused (chain-growth prevention).
2. `sortedUniqueNonemptyStrings` strict-sortedness is correct canonicalization enforcement.
3. v2.1 path deliberately constructs evaluator input WITHOUT cumulative arrays — read-only
   audit reproduction, never a second authority channel, exactly as speced.
4. Producer validates-before-copy and refuses oversize/schema-mismatch/pin-mismatch with
   explicit operator guidance — correct fail-closed ordering.
5. Provenance schema-version equality (artifact vs harnessProvenance) enforced at parse.
6. Honest dual-oracle disclosure (352,893 cumulative-removal vs 352,889 strict-relabel)
   verified consistent with the documented transformation semantics — the 4-byte delta is
   exactly the schema-string lengths, plausible and non-conflated.

## Boundary confirmations

- `adversarial-probes.json` intentionally unchanged — verified consistent with its role as
  legacy direct-evaluator corpus.
- No CIG-004 merge-push semantic repair included — correct; the overlap coordination note
  is important and accurate.
- Run-1 immutable oversize object NOT cleared by this patch — the exact-object exception
  remains correctly separable as CTO governance.

## Recommendation

Land through the governed validation-infrastructure batch channel. Combined with the
previously-reviewed scanner patches, the evidence-scan red-streak recurrence class is
structurally closed for run-2 packages.

