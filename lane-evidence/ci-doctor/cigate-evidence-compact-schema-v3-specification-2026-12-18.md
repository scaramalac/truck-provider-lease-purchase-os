# CI Doctor — compact CI-gate evidence schema/storage specification (2026-12-18)

Author: ci-doctor  
Status: implementation-ready specification and governance input; **no landing authorization**  
Scope: prevent recurrence of the binding-run-1 `ci-gate-evidence.json` evidence-size failure in run-2 and later runs, without weakening certification semantics

## Decision recommended

Publish a new compact artifact schema, **`phase12-ci-gate-evidence/v3`**, with four coupled controls:

1. **Remove the non-authoritative per-link `cumulativeDiffFiles` arrays entirely.** The authoritative skip-classification evidence remains `ownDiffBaseSha` + `ownDiffFiles`.
2. **Serialize canonically as UTF-8 `JSON.stringify(artifact, null, 1)` with no BOM and no trailing newline, end to end.** The collector output and package member must be byte-identical.
3. **Fail closed before publication when the serialized artifact exceeds the 500,000-byte evidence-artifact policy.** The collector/member producer must refuse rather than create another scanner-red package member.
4. **Preserve v2.1 as read-only historical input.** Existing v2.1 artifacts remain evaluable for audit reproduction, but new binding runs emit only v3.

This is deliberately a schema-v3 change, not v2.2: deleting a formerly required chain-link property is a breaking artifact-shape change even though the certification semantics are unchanged.

## Why this is necessary

Machine-verified current state:

- Canonical run-1 artifact: `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json`
- Bytes: **570,849**
- sha256: `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d`
- Scanner policy limit: **500,000** bytes, inclusive
- Excess over policy: **70,849** bytes
- Evidence-scan consequence: every completed non-cancelled evidence-scan run since the artifact introduction has failed on this exact object; other scan families pass.

The artifact contains 886 chain links. 884 links have both `cumulativeDiffFiles` and `ownDiffFiles`; 2 terminal/self-shaped links have both null. There are 2,941 cumulative rows, 2,786 own-diff rows, and 1,389 unique path strings. `chainEvidence` contributes 503,562 of the 570,849 bytes.

The evaluator's own comment and control flow already establish the semantic split:

- `cumulativeDiffFiles`: “Diagnostic nearest-green cumulative reconstruction only. Not authority for CIG-004.”
- `ownDiffFiles` + `ownDiffBaseSha`: authority for the evidence-only fast path.

Thus the largest repeated data family is explicitly non-authoritative diagnostic payload. It is not needed by the rollup validator, which re-evaluates the verdict from the embedded authoritative chain evidence.

## Exact size oracle

All measurements are byte lengths of UTF-8 JSON derived from the exact canonical run-1 object, with no trailing newline unless stated.

| representation | bytes | policy result |
|---|---:|---|
| current schema, collector-style indent-2 + newline | 616,129 | over |
| current schema, canonical package indent-1 | 570,849 | over by 70,849 |
| current schema, minified only | 507,263 | over by 7,263 |
| omit `cumulativeDiffFiles`, canonical package indent-1 | **352,893** | **passes with 147,107 bytes headroom** |
| omit cumulative + intern repeated `ownDiffFiles` paths, indent-1 | 296,198 | passes, but adds an interning table and decoder complexity for only 56,695 additional bytes of headroom |
| omit cumulative + columnar chain tuples, indent-1 | 300,901 | passes, but replaces the self-describing object shape with positional decoding for only 51,992 additional bytes of headroom |
| omit cumulative + columnar tuples + interned paths, indent-1 | 244,221 | passes, highest complexity |
| deterministic gzip of current minified object | about 57,896 | compact, but opaque raw evidence and validator/storage complexity |

Conclusion: removing the non-authoritative arrays is the only low-complexity change that is both semantically safe and sufficient. Formatting alone is insufficient; gzip is an optimization, not a certification-evidence design. Interning/columnar encodings should remain contingency options, not the initial repair.

## v3 artifact contract

### Top-level shape

All existing v2.1 top-level evidence fields remain unless explicitly changed here:

- `schema` MUST be exactly `phase12-ci-gate-evidence/v3`.
- `evaluatedAt`, `syntheticDevelopmentEvidenceOnly`, `productionAuthorization`, `repo`, `branch`, `rcCommitSha`, `rcCommitIsEmpty`, `verdict`, `mechanism`, `qualifyingRunIds`, `checks`, `runEvidence`, `chainEvidence`, `chainEvidenceComplete`, `chainTermination`, `harnessProvenance`, and `chainDepth` retain their existing meanings.
- `harnessProvenance.schemaVersion` MUST exactly equal the top-level `schema`.
- Unknown future versions MUST fail closed.

### Compact chain-link shape

Each v3 `chainEvidence` entry MUST have exactly these properties:

```json
{
 "sha": "<lowercase 40-hex sha>",
 "greenPushRunSkippedHeavy": true,
 "ownDiffBaseSha": "<lowercase 40-hex sha>",
 "ownDiffFiles": ["path/one.md"]
}
```

Rules:

1. `cumulativeDiffFiles` MUST NOT appear anywhere in a v3 chain entry, even as `null` or an empty array.
2. No other additional chain-entry properties are permitted. Certification evidence should not depend on JavaScript's loose excess-property behavior.
3. If `greenPushRunSkippedHeavy === true`, both `ownDiffBaseSha` and `ownDiffFiles` MUST be non-null; this is already required semantically by CIG-004 evaluation.
4. If `greenPushRunSkippedHeavy === false`, both `ownDiffBaseSha` and `ownDiffFiles` MUST be exactly `null`. Heavy-validated links do not need skip-authority diff payload, and retaining it would recreate unbounded diagnostic growth.
5. `ownDiffFiles` entries MUST be non-empty unique strings in canonical sorted order. The run-1 corpus already satisfies sorted/unique/non-empty for every non-null own-diff array, so this is a codification of existing deterministic behavior, not a semantic change.
6. The evaluator MUST continue to use only own-push diff evidence for CIG-004 skip-validity evaluation.

### Canonical serialization and byte identity

The collector MUST construct the v3 object in stable key order and serialize it exactly as:

```text
UTF-8 bytes of JSON.stringify(artifact, null, 1)
```

with no BOM and no trailing newline.

`produce-freeze-members.mjs` MUST then byte-copy the collector output into the package after parsing and validating it. It MUST NOT parse-then-reserialize the CI-gate artifact. This repair closes a currently machine-verified provenance gap: the producer header calls the member a “verified copy,” but the implementation currently routes it through `writeStaged(... JSON.stringify(obj, null, 1))`, making it a transformation of the collector bytes rather than a byte copy.

The same canonical serialization should be used when emitting other JSON members, but byte-copy enforcement in this specification is mandatory specifically for `ci-gate-evidence.json`.

### Size budget

The exact serialized artifact byte length MUST be at most 500,000 bytes, matching `evidenceArtifactSizeLimitBytes` in `scripts/evidence-artifact-size-scan.ts`.

Required behavior:

- The collector checks the exact serialized byte length before writing its output. Over-limit output is a nonzero-exit refusal, not a publishable artifact.
- `produce-freeze-members.mjs` rechecks the input file byte length before copying. Over-limit input refuses member production.
- The refusal MUST occur before package publication and MUST NOT leave partial package members behind.
- The failure message MUST state byte length, limit, schema, and pin so the operator can repair machinery rather than mutate evidence.
- A run that cannot produce in-policy evidence is not certifiable. That is correct fail-closed behavior: red-before-publication is preferable to pushing a hash-bound oversize object into immutable lane canon.

For the run-1-shaped corpus, removing cumulative arrays yields 352,893 bytes, so v3 passes this budget with 147,107 bytes of headroom.

## Rollup integration requirements

`phase12-ci-gate-evidence/v3` must be introduced atomically across all consumers. A partial migration is itself a validation defect.

Required coordinated changes:

1. `lib/phase12-ci-gate-evidence.ts`
   - Introduce versioned artifact parsing/types.
   - Accept historical v2.1 input read-only, ignoring legacy `cumulativeDiffFiles` during evaluation.
   - Accept v3 input only when chain entries satisfy the exact compact shape above.
   - Reject unknown schema versions and v3 objects carrying `cumulativeDiffFiles`.
   - Keep CIG-004 evaluation semantics unchanged; this specification does not adjudicate or implement the separate merge-push diff-semantics dispute.
2. `scripts/validate-phase12-ci-gate-evidence.ts`
   - Emit only v3 for new artifacts.
   - Stop collecting/emitting cumulative diff arrays.
   - Serialize canonically and enforce the 500,000-byte budget before writing.
   - Bind evaluator/collector/gate/workflow hashes as before.
3. `lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs`
   - Validate schema and pin after parse.
   - Reject over-limit input.
   - Byte-copy collector output into the staging member rather than reserializing it.
   - Preserve atomic staging publication.
4. `lane-evidence/atlas/uat-execution/harness/assemble-freeze-package.mjs`
   - Continue copying member bytes exactly.
   - Fixture-member generation may remain small and explicitly nonbinding.
5. `scripts/assemble-rc-g24-uat-rollup.mjs`
   - Transcribe `ciGateLinkage.schema` dynamically from the parsed artifact instead of hardcoding `phase12-ci-gate-evidence/v2.1`.
   - Refuse a missing/malformed artifact schema rather than defaulting or coercing.
6. `lib/rc-g24-uat-rollup.ts` and `scripts/validate-rc-g24-uat-rollup.ts`
   - Replace the single-version pin with an explicit supported-version set `{v2.1 historical, v3 current}`.
   - Re-evaluate v2.1 and v3 artifacts through the corresponding version-aware parser.
   - Require `ciGateLinkage.schema` to exactly equal the embedded artifact's `schema`.
   - Require copied linkage fields to agree with the artifact, as already intended for the other summary fields.
7. Tests and fixtures
   - `tests/unit/phase12-ci-gate-evidence.test.ts`
   - `tests/unit/rc-g24-uat-rollup.test.ts`
   - `tests/fixtures/certification/adversarial-probes.json`
   - focused harness producer/assembler tests or positive-control scripts where those exist

### Newly exposed linkage-validation gap

The current rollup validator validates the artifact schema itself but does not appear to compare `ciGateLinkage.schema` with the parsed artifact schema. Meanwhile `scripts/assemble-rc-g24-uat-rollup.mjs` hardcodes the linkage schema to v2.1 and comments that transcription errors cannot pass because the validator re-parses the artifact. That assurance is incomplete for the schema field. The v3 migration must close this hole with an exact equality check; otherwise a mixed-schema package can carry internally inconsistent provenance even when artifact re-evaluation succeeds.

## Semantic noninterference with CIG-004

This specification deliberately does **not** choose the correct merge-push diff semantics. The CTO CIG-004 ruling and ci-doctor's separate semantic-reconciliation input remain the governance channel for that question.

The storage schema is agnostic to that repair: whatever the authoritative own-push diff is after the CIG-004 machinery repair, v3 stores exactly that authoritative result in `ownDiffBaseSha`/`ownDiffFiles` and nothing else. Therefore this compaction can proceed independently, but only through the same post-freeze governance channel as other validation-machinery changes.

## Positive controls required before landing

Minimum acceptance tests, all machine-executed:

1. **Historical compatibility:** a v2.1 fixture evaluates to the same verdict/check family results as before the migration; legacy `cumulativeDiffFiles` is ignored, not authority.
2. **v3 semantic equivalence:** the same evidence expressed in v3 compact form yields the same verdict and qualifying run IDs as the equivalent v2.1 fixture.
3. **Anti-inflation rejection:** a v3 object containing `cumulativeDiffFiles` on any chain entry is malformed even if all other evidence is valid.
4. **Exact-shape rejection:** unknown extra chain-entry keys are malformed; missing keys are malformed.
5. **Skip-authority fail-closed:** a skipped-heavy v3 link missing `ownDiffBaseSha` or `ownDiffFiles` fails CIG-004.
6. **No unbounded heavy-link payload:** a non-skipped v3 link carrying non-null own-diff fields is malformed.
7. **Deterministic paths:** duplicate, empty, or unsorted `ownDiffFiles` arrays are malformed.
8. **Provenance consistency:** top-level v3 with `harnessProvenance.schemaVersion` v2.1 is rejected, and vice versa.
9. **Unknown-version closure:** `phase12-ci-gate-evidence/v2.2`, `/v4`, and missing schema all fail closed.
10. **Size boundary:** a synthetic in-policy artifact at exactly 500,000 bytes is acceptable to the size control; a 500,001-byte artifact refuses before output/publication.
11. **Run-1-shaped size oracle:** programmatically removing cumulative arrays from a run-1-shaped corpus yields 352,893 package-indent-1 bytes, below the policy by 147,107 bytes. The test should generate this corpus programmatically rather than commit another large fixture.
12. **Byte identity:** sha256 of the collector output file equals sha256 of `ci-gate-evidence.json` in the produced members directory; a one-byte post-collection mutation causes refusal.
13. **Atomic refusal:** over-limit or malformed CI-gate input leaves no partially published six-member output directory.
14. **Rollup schema transcription:** `ciGateLinkage.schema` differing from embedded artifact schema is a rollup finding; exact equality passes.
15. **Scanner rehearsal:** a scratch tree/package containing the v3 run-1-shaped artifact passes the evidence-artifact size policy for that member.
16. **Independent review:** because this is validation/certification machinery, the implementation requires the fleet's independent prelanding review process; this specification is not itself approval.

## Explicit non-goals and boundaries

- No mutation, compaction, deletion, or rewriting of the immutable run-1 artifact.
- No authorization to land the exact-object scanner exception patch. That governance decision remains separate and still controls whether the existing red-scan streak clears.
- No claim that v3 clears the current scan by itself: even after v3 exists, the historical run-1 object remains in the tip tree unless governance disposes it.
- No resolution of emitter/launcher identity-laundering findings; run-2 remains blocked under the separate A4/emitter adjudication path.
- No weakening of CIG-004, RC-G24 rollup re-evaluation, exact-hash evidence linkage, or fail-closed chain termination requirements.
- No compression or opaque evidence substitution in the initial repair.

## Recommended implementation posture

This is a compact, bounded batch item:

- land schema/version-aware evaluator + collector + rollup integration in one atomic validation-machinery change;
- include the byte-copy and size-refusal hardening in the same change because schema compaction without a hard budget is not durable prevention;
- keep path interning, columnar encodings, and gzip sidecars as contingency design notes only if future authoritative own-diff evidence still approaches the budget;
- do not couple implementation to the unresolved CIG-004 semantic repair except by coordinating review order if both touch the same evaluator files.

The central design principle is: **certification artifacts should carry authoritative evidence compactly and deterministically, while non-authoritative reconstruction diagnostics must either be derivable on demand or compressed outside the binding evidence path. They must not become immutable oversize canon.**
