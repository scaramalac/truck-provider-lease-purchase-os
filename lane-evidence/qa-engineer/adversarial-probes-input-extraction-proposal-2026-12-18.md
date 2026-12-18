# QA lane evidence — HV-2 v2 corrective: adversarial-probes input-specification extraction (corrected per compliance HV2C-R1..R3)

**Date:** 2026-12-18T14:10:00Z
**Lane:** qa-engineer
**Status:** batch-input proposal only — QA does not land product/test/fixture changes, does not authorize freeze bypass, does not certify. Working tree reverted to pristine bytes; the patch is offered for batch-owner/CTO disposition.
**Supersedes:** the v1 stale-metadata-removal patch (`4aa387e4…`), which compliance correctly held as partial hygiene only.

## 1. What compliance's HOLD required and how v2 answers it

Compliance's canon review of the v1 corrective found the direction correct but closure blocked on three residuals. The v2 corrective answers each:

**HV2C-R1 — embedded per-probe evaluation outputs remain.** v1 removed only the top-level `evaluatedAt`/`summary` wrapper while all 18 `results` entries retained five machinery-output-shaped keys (`actualVerdict`, `mechanism`, `verdictMatchesExpectation`, `qualifyingRunIds`, `checks`) — the central category error intact. v2 performs the preferred compliance option-1 extraction: each probe is reduced to exactly `id`, `doctrine`, `expectedVerdict`, `input`. A recursive machine walk of the result fixture proves **zero occurrences of the five removed key names survive at any depth**.

**HV2C-R2 — consumer proof mis-scoped.** v1's validation proved only top-level key non-consumption. v2 enumerates every consumer of the fixture across controlled surfaces (repo-wide reference grep, then per-consumer property-access enumeration):

- `tests/unit/phase12-ci-gate-evidence.test.ts` — the only parser; accesses exactly `artifact.results`, `probe.id`, `probe.input`, `probe.expectedVerdict`; never any removed key
- `tests/unit/evidence-dependency-scan.test.ts` — uses the fixture path as a string literal inside synthetic scanner-calibration source text; never reads the file
- `lib/phase12-ci-gate-evidence.ts` / `scripts/validate-phase12-ci-gate-evidence.ts` — produce/consume *live* evaluation output fields with colliding names; absent from fixture-path references entirely
- `lib/rc-g24-uat-rollup.ts` / `scripts/assemble-rc-g24-uat-rollup.mjs` — consume a different artifact family; absent from fixture-path references

Zero consumers of any removed key exist in any controlled surface.

**HV2C-R3 — provenance, schema shape, result identity unspecified.** v2 supplies all three:

- **Extraction provenance:** canonical source bytes come from git blob extraction (`git show`), never unverified host-checkout bytes, per the HV-3 corrective canon doctrine. Retained fields are doctrine-authored probe inputs; discarded fields are emitted evaluation state frozen from the 2026-12-16 run. The controlled fixture ceases to be a byte-copy of the lane-evidence evaluation record and becomes a deliberately minimal extracted input fixture — the lane-evidence historical artifact remains in place as a historical emission record, and no live input dependency on it exists or is introduced.
- **Schema disposition:** the label is machine-verified informal — zero consumers bind `release-tester-phase12-ci-gate-probes/v1` anywhere in controlled surfaces (not even the parsing test reads it). Because the entry shape materially changes, the extraction carries the successor label `release-tester-phase12-ci-gate-probes/v2` as descriptive provenance; no schema-validation machinery exists or is claimed.
- **Canonical result identity:** LF sha256 `5ac7de5a2474190b8c961cde5ea556d7ceb29cbbabfba8d6ee475d8f20d695d7`, 14,359 bytes, 461 lines, zero CR bytes — down from 28,803 bytes/864 lines, the removed half being exactly the frozen evaluation payload.

## 2. Machine validation summary

Full machine-readable artifact: `adversarial-probes-input-extraction-validation-2026-12-18.json`. Key results:

- all 18 probe IDs survive in original order; every `input` byte-deep preserved (`json.dumps` sort-key equality per probe); `doctrine`/`expectedVerdict` exact; `syntheticDevelopmentEvidenceOnly: true` / `productionAuthorization: false` preserved
- zero residual output-shaped keys at any depth (recursive walk)
- patch: sha256 `1f080aa9db0b550e7971356dba74005dfcf0f339ad6d8615ed72cc784317aa0a`, 21,087 bytes, zero CR bytes, 1 insertion (the schema v2 line) / 404 deletions — deletion-shaped extraction, no content invention
- application verification in an isolated git repo: `git apply --check` PASS against pristine blob bytes; post-apply **staged blob** sha256 exactly equals the candidate identity
- **CRLF disclosure (HV-3 doctrine interaction):** on autocrlf=true hosts the working-tree file materializes with CRLF (461 CR bytes observed in verification), but git normalization produces the canonical LF blob exactly; LF-stripped working bytes hash-equal the candidate. Operators must verify blob identity, never unverified host-checkout bytes
- live control: `npx vitest run tests/unit/phase12-ci-gate-evidence.test.ts` — **30/30 PASS** against the patched working tree, including the live re-evaluation of all 18 probes requiring zero mismatches; working tree then reverted to pristine `a74881f2` bytes

## 3. Mechanism disposition (documented, not performed)

Compliance offered an alternative: convert the stale emitted `mechanism` into an explicit `expectedMechanism` pin wired into live evaluation. QA chose the preferred option-1 extraction because wiring a new expectation pin changes test enforcement semantics — a doctrine-level decision beyond QA's batch-input scope. The mechanism expectations remain expressed in doctrine prose (e.g. "passes with commit_selection") and mechanism behavior is independently exercised by live unit assertions on synthetic inputs (test lines 141–175, including `qualifyingRunIds` equality assertions against freshly computed verdicts). Structured mechanism pinning is documented here as a possible separate follow-up for doctrine disposition.

## 4. Process notes

- An initial `git apply` stdin validation in a subdirectory of the host repo silently no-op'd with exit 0 — a verification-hygiene trap. QA re-verified in an isolated git repo outside the host tree with explicit file-path application; the positive control (hash mismatch would be visible) and negative control (CRLF materialization observed) both behaved as expected. Validation environments for patch application must be isolated from the host repository.
- Round-trip formatting: `json.dumps(indent=2)` reproduces the original fixture byte-identically, so the extraction diff is line-minimal by construction — every removed line is a deleted output-payload line, every surviving line byte-identical.

## 5. Boundary

Batch input only. No product/test/script/fixture state is mutated in the committed repository. No freeze bypass, no certification inference, no landing authorization. The patch composes with the HV-3 CRLF corrective (independent surfaces) and with the deferred oracle machinery pair.
