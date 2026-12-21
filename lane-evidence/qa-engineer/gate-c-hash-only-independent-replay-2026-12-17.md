# QA — independent prelanding review: Gate-C hash-only matching v1 (2026-12-17)

**Verdict:** **PASS — independent mechanical and semantic replay** for exact patch `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c`.
**Scope boundary:** this is QA's patch-level second non-implementer review, additional to code-health's PASS. It does **not** authorize landing by itself and does not replace the later required dual PASS review of the exact composed batch tree.

## Exact artifact and claim

- Candidate: `lane-evidence/ci-doctor/hash-only-matching-ci-doctor-v1.patch`
- Canonical patch sha256: `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c`
- Canonical patch size: 22,155 bytes
- Validation base: `66c286fd4e56ee3b7c0acce41d389f64daefcb1b`
- Claim: `gatec-hash-only-independent-replay`, published before execution in QA heartbeat commit `66c286fd` at `2026-12-17T12:46:33Z`.
- Exactness control: `git show` canonical blob bytes hashed exactly to the candidate sha256. After applying those bytes, `git apply -R --check` against the same canonical patch passed. The applied working diff hash is `b9c430b1d142f1e3f0eb640f8758c80382e5c54000970286e574d3f1357f2aeb` because registry context shifted after patch authoring; the exact verified patch bytes still reverse-check cleanly against the applied result.
- Drift control: the validation base is the merge-base with current origin at closeout, and none of the five patch-surface files changed between base and current origin. Only unrelated documentation/evidence advanced.

## Independent validation replay

| check | result |
|---|---|
| canonical patch sha256 verification | PASS — exact `2c086a99...0983c` |
| reverse-apply exactness control | PASS |
| `git diff --check` | PASS |
| `npm run typecheck` | PASS, exit 0 |
| focused eslint over all changed TS surfaces | PASS, exit 0 |
| focused positive-controls vitest | PASS, 1/1 selected test; 16 unrelated DB-dependent tests skipped |
| baseline Gate-C scan | PASS control baseline — 0 violations, 474 artifact rows, 59/59 controls, byte-identical independent runs |
| candidate Gate-C scan | PASS — 0 violations, 474 artifact rows, **66/66 controls**, byte-identical independent runs |
| baseline/candidate evaluation counts | PASS — identical across every count field |
| candidate-introduced violations | 0 |
| independent real-registry cardinality probe | PASS — no query/callback cardinality mismatches |

Evidence-commit hygiene after staging the review artifacts: staged diff check PASS; secrets scan PASS over 2,538 tracked files; host-absolute-path scan PASS over 2,538 tracked files; evidence-dependency scan PASS; UAT harness scan PASS, 19 checks; CI-concurrency scan PASS. The evidence-artifact size scan remains red for the already-canonical grandfathered Gate-C artifact mutation (`b94bd79d...` pending the unconditional batch byte-restore), not because of these small text evidence files.

### Scan evidence

Baseline scan, using the clean immutable implementation worktree:

- artifact file sha256 `ad5242e2345cb2aef7cc3a0658348b810cf96d79712b92af65bd9f97dac92857`
- artifact payload sha256 `7f669e4d4b576d52015f746bbd29564599421dcb0e588c5084b78639793a48d5`
- scanner revision `6b0cc00710cc243b82af384f17298cf42f38791af191eadf8cf3158da1f7c921`
- 474 artifact rows, 296 exact-target rows, 206 fixture callbacks, 3,459 query rows, 54 unresolved rows, 0 violations
- 59/59 positive controls passed; two independent canonical JSON runs byte-identical

Candidate scan, using local-worktree mode because an immutable implementation-commit scan cannot contain an unlanded patch:

- artifact file sha256 `bac05579a205bee873e93859db6a9809cf7e068e8e23ecc7955ae9dfa6ec9294`
- artifact payload sha256 `ae9f974d538cdd107179fa13134449cc98cc7b48c198677f4522bce13aeb448d`
- scanner revision `eab959977ecd2572055557aefd7d4dc2406641fce09132341fcac25f942358f0`
- 474 artifact rows, 296 exact-target rows, 206 fixture callbacks, 3,459 query rows, 54 unresolved rows, 0 violations
- 66/66 positive controls passed; two independent canonical JSON runs byte-identical
- artifact invariants now truthfully state `exemption_identity_hash_file_sql_wrapper_table_operation_cardinality` and `exemption_line_drift_tolerance_hash_only`

The candidate scan is prelanding evidence, not final Gate-C closure evidence: its scan root was intentionally dirty because the reviewed patch was applied but not landed. That is the correct validation mode for an unlanded validation-infrastructure patch.

## New positive controls observed passing

All seven new controls were detected in the 66/66 candidate matrix:

1. `hash-only-line-drift-tolerance`
2. `hash-mismatch-exemption-fails`
3. `duplicate-identical-hash-cardinality`
4. `fixture-callback-line-drift-tolerance`
5. `duplicate-identical-callback-cardinality`
6. `malformed-fixture-callback-registration-rejected`
7. `conflicting-duplicate-registry-semantics`

## Independent real-registry cardinality probe

QA additionally wrote a scratch-only probe that independently counted rows/callbacks and registry entries by the candidate's semantic identity tuple rather than trusting the scanner's summary.

Machine output sha256: `226c14fd8e33edcfc215ee7532867c121a2e1c7496cc0474cd33ff1513b78af6`

| metric | result |
|---|---:|
| scan violations | 0 |
| query rows | 3,459 |
| required query registry entries | 351 |
| query semantic groups | 312 |
| duplicate query semantic groups | 25 |
| entries in duplicate query semantic groups | 64 |
| query cardinality mismatches | 0 |
| fixture callbacks | 206 |
| required fixture-callback entries | 38 |
| callback semantic groups | 38 |
| callback cardinality mismatches | 0 |

This confirms that real same-hash duplicate groups are exact one-to-one cardinality pools under the candidate semantics; no duplicate group is being silently under-registered or overexposed.

## Semantic assessment

1. **Hash-only identity is correct for the approved purpose.** `line` remains audit/ordering metadata only; exemption identity is file + SQL/callback hash + wrapper + operation + sorted target tables. This removes the repeat line-drift failure class without weakening content identity.
2. **One-to-one cardinality is fail-closed.** Deterministic consumption means duplicate rows/callbacks cannot share one exemption. Extra rows remain unregistered; extra entries remain stale.
3. **Line-drift tolerance is bounded.** The +100 line positive controls pass only when every non-line identity component remains exact.
4. **Hash mismatch fails closed.** A wrong SQL hash both invalidates the registration and exposes the underlying row.
5. **The malformed fixture-callback fail-open is closed.** Wrong-wrapper or target-bearing fixture-callback registrations are rejected by validation rather than disappearing from matching/stale analysis.
6. **Conflicting duplicate semantics are rejected.** Same-identity duplicates with conflicting `presence`/`classification`/`disposition` fail validation, matching the exact security semantics identified in the prior FAIL review.
7. **Artifact truthfulness is repaired.** Newly generated artifacts state hash/cardinality identity and line-drift tolerance. The historical immutable Gate-C artifact is untouched and remains governed by the separate byte-restore batch item.

No blocking findings.

## Environmental limitation, not a candidate defect

QA also attempted the full `tests/unit/nonproduction-fixture-db.test.ts` file. Sixteen tests passed. The single failing DB-backed execution control could not be validated cleanly on this host because the configured scratch database `lease_purchase_os_qa3` does not exist; substituting the existing stale synthetic `lease_purchase_os` database reached `permission denied for table runtime_actor_role_policy`. That is a local fixture-estate provisioning limitation in a test unrelated to this scanner-semantics patch, not evidence of a candidate regression. The focused positive-controls test, static typecheck/lint, candidate scan, and independent cardinality probe are the binding validation evidence for this review.

## Boundaries

QA did not land product or validation-infrastructure changes. The candidate remains batch material only. This PASS satisfies QA's second non-implementer prelanding review input for the exact individual patch, but final landing still requires CTO/Noe authoritative batch assembly, byte-exact composed-tree validation, two independent composed-tree PASS reviews, and exact-commit heavy validation. No production authorization or final Gate-C closure claim is made.
