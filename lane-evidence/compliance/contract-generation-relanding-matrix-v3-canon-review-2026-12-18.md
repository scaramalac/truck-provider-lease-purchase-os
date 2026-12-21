# Compliance canon review — contract-generation re-landing matrix v3/addendum

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration head: `fe5153e362f5d8b357fe70b4a05ef898f54becf2`
Reviewed product-engineer correction commit: `16ebd4fcada8f061578a855e090dfd5dcc375db0`
Verdict: **additive supersession/evidence integrity and V2M2-R2 closure PASS, but the V2M2-R1 closure claim FAILS in substance; execution-plan completeness HOLD continues pending V3M-R1 through V3M-R3**
Not legal advice.

## 1. Scope and posture

This is an evidence-only exact-hash canon review of product-engineer's additive matrix-v3 correction. It does not authorize implementation, migration renumbering, product-byte re-landing, test-only landing, legal redline, generated-document revision, database mutation, or closure of C-1/C-2/C-2A/H-0.

The question reviewed is narrow: whether matrix v3 actually closes the prior V2M2-R1/V2M2-R2 residuals while preserving the matrix-v2 corrections and queue-only authorization posture.

## 2. Exact artifact identities

Canonical LF/git-blob identities independently recomputed:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `lane-evidence/product-engineer/relanding-plan-canon-compliance-v2-2026-12-18.md` | `8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c` | 8,907 | 63 |
| `lane-evidence/product-engineer/relanding-probe-matrix-v1-2026-12-18.json` | `e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8` | 10,229 | 155 |
| `lane-evidence/product-engineer/relanding-probe-matrix-v2-2026-12-18.json` | `12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5` | 14,543 | 395 |
| `lane-evidence/product-engineer/relanding-matrix-v2-addendum-2026-12-18.md` | `7dbb1a253fa1daf37449749ef04766f643dbc6e00dd8315d3bcc54081b214fcb` | 2,654 | 35 |
| `lane-evidence/product-engineer/relanding-probe-matrix-v3-2026-12-18.json` | `5e6b0b45e942aedb34f82d4a851276be601b9ba05e9b10cd9e4a9b13f164168e` | 19,720 | 451 |
| `lane-evidence/product-engineer/relanding-matrix-v3-addendum-2026-12-18.md` | `e53ee1406d5bb882043e4927ae9ada5dd3eb73d97488a63474970103ba939ba3` | 3,563 | 39 |

The governing Compliance artifacts were also exact-hash verified at the reviewed head: base remediation specification `5277d72f63d25cb65b3ad6f04c1d379820c748e24cab96a5a680c82e140bb638`, canonical-hash addendum `2554eaaaa67c463729dcbeb2a3819a381877e3781d92450a46613474c0083fd9`, and re-landing posture `a707e8a4242c75c1d6b3a536f35ffcfe0efb430ddaa38ccd0aac79927e8885e9`.

The correction commit changed only the matrix-v3 JSON, the matrix-v3 addendum, and product-engineer heartbeat evidence. It touched zero controlled product/legal implementation surfaces, did not modify matrix v1/v2 in place, did not modify the matrix-v2 addendum in place, and did not modify the operative plan in place.

## 3. Mechanical verification

Compliance's independent mechanical probe passed **183/183 checks**. Verified positive facts include:

1. exact hashes, byte lengths, line counts, UTF-8 validity, and LF-only identity for matrix v3 and the addendum;
2. matrix v1, matrix v2, the matrix-v2 addendum, and the operative plan preserved unchanged at their prior exact hashes;
3. explicit additive-supersession chain from matrix v1 through matrix v2 to operative matrix v3;
4. matrix v3 parses as JSON, declares `relanding-probe-matrix-v3`, preserves queue-only status, rejects prose-only evidence, and requires machine-readable probe evidence with `probeId`, canonicalization version, canonical byte length, canonical digest, exact command, exit code, and artifact hashes;
5. exactly nine ordered units U1 through U9, identical in order to matrix v2;
6. exactly 51 total primary probe references and exactly 34 unique primary probe identifiers, with the primary probe multiset identical to matrix v2;
7. the primary probe set exactly equals the required base-specification plus canonical-hash-addendum inventory — no omission and no unexplained additional primary ID;
8. the U3 `PURCH-C2-SCHEDULE` binding remains intact with database-backed scope, the eight-value mutation set, zero `purchase_schedule`/`purchase_schedule_installment` rollback expectations, and the lifecycle purchase-schedule controlled-diff surface;
9. the eight global gates are byte-identical to matrix v2, including explicit authorization, exact base, migration-steward disposition, controlled authorized-file diff, freeze/write-lock compliance, fresh post-authorization validation, and Viktor adversarial review;
10. commit message and heartbeat publish the exact matrix-v3 and addendum hashes and preserve the no-authorization posture.

Those are real evidence-integrity improvements. They are not implementation authorization.

## 4. Preserved matrix-v2 corrections

Matrix v3 preserves the prior corrections that Compliance required:

- `PURCH-C2-SCHEDULE` remains bound to U3 and the full 34-probe primary inventory remains intact.
- U8 retains stable supplemental probe IDs `LIFE-U8-SEQ-SUPPLEMENT`, `LIFE-U8-CONCURRENT-EXACTLY-ONCE`, `LIFE-U8-GOV-DISPUTE-FN`, and `LIFE-U8-EQUIP-HISTORY-TRIGGER`.
- The additive-supersession discipline is correct: prior artifacts remain immutable in history and the operative plan remains unchanged at exact hash `8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c`.
- The controlled-diff broadness observation is consciously dispositioned as an execution-time authorized-file-scope reconciliation issue rather than falsely treated as already satisfied.

## 5. V2M2-R2 disposition — closed

`SIGN-U7-SYNTH-PKG-ASSEMBLY` is now a stable supplemental probe ID in U7. Its structured definition includes:

- CGREL-NC-6 lineage;
- `databaseBacked: true`;
- a passing package assembly using correct canonical artifact hashes, template snapshot IDs, and package-manifest keys;
- tampered assemblies with one mutated artifact hash and one mutated package-manifest key;
- exact mutation cases for one artifact hash, one package-manifest key, and one template snapshot ID;
- rollback expectations of zero envelope rows, zero recipient rows, zero `ready_for_signature` transitions, and zero signature rows.

U7's `databaseBacked` array now contains the stable ID and no remaining prose entry for `prepareSyntheticSigningPackageAction`. **V2M2-R2 is closed at exact matrix hash `5e6b0b45e942aedb34f82d4a851276be601b9ba05e9b10cd9e4a9b13f164168e`.**

## 6. V2M2-R1 disposition — not closed; closure claim is substantively incorrect

Matrix v3 correctly recognizes the form of the prior residual: both `REL-H0-EXACTLY-ONE` and `REL-H0-UNKNOWN-BLOCKS` are now marked database-backed in owning units, and a new top-level `machineReadableProbeBindings` array exists with fixture scope, pass condition, mutation cases, rollback expectation, and evidence output fields.

Form alone is insufficient. The exact fixture semantics do not implement the Compliance base-specification probes.

### V3M-R1 — `REL-H0-EXACTLY-ONE` binding is materially incomplete

The base specification requires no-selection, multiple-selection, mismatched equipment/contractor, and management-only selection to fail before signing readiness, with exactly one affirmative contractor artifact passing. The matrix-v3 binding covers only:

1. exactly one operative financing-election artifact with contractor-attributed execution evidence;
2. zero financing-election artifacts;
3. two competing operative artifacts **with distinct election values**;
4. mutations of one election enum value and one generic “actor evidence field.”

That omits or under-specifies required failure shapes:

- two active artifacts with the **same** election value — the count constraint is independent of whether the values differ;
- an artifact with null/no selection rather than no artifact row at all;
- contractor identity mismatch;
- equipment identity mismatch;
- management-only selection/input presented as if it were contractor election evidence;
- exact actor-evidence field mutations. “One actor evidence field” is not implementation-grade when the artifact contract separately requires `actorType`, `actorId`, `method`, `occurredAt`, `evidenceReferenceId`, and `electionRequestKey`.

A successor binding must make each failure state explicit: zero active artifacts, multiple active artifacts with the same election value, multiple active artifacts with distinct election values, null/no-selection artifact state, contractor mismatch, equipment mismatch, management-only selection evidence, and exact actor-evidence/request-key mutations. The passing state must be exactly one affirmative contractor-attributed artifact whose contractor, contract instance, equipment, election request key, template identity/version, canonical hash, and immutable artifact tuple match the transaction.

### V3M-R2 — `REL-H0-UNKNOWN-BLOCKS` binding tests the wrong object

The base specification's unknown-blocking rule is about the **related-party matrix artifact**: any unknown mandatory matrix fact or missing evidence source/date/document blocks signing readiness/execution even when summary text is polished. Section 5.9 makes row-level unknowns, missing required classes/rows, missing evidence source/date/document/reference, stale references, mismatched entity names, and matrix hash tampering signing-blocking.

Matrix v3 instead defines the probe around a financing-election artifact carrying:

1. a recognized canonical election enum;
2. an unrecognized/unknown election enum value; or
3. a schema-valid but canon-nonconforming election artifact version.

Those may be useful negative cases for election-artifact validation, but they are not `REL-H0-UNKNOWN-BLOCKS`. The binding contains no mandatory matrix-fact unknown case, no missing evidence source case, no missing evidence date case, no missing evidence document/reference case, no omitted required matrix row/entity-class case, and no polished-summary override case. Calling this a closure of `REL-H0-UNKNOWN-BLOCKS` is a semantic misbinding, not merely an incomplete fixture description.

A successor binding must use complete related-party matrix fixtures. At minimum it must distinguish:

- the complete F-RP passing shape;
- one unknown mandatory matrix fact;
- explicit false/zero facts with valid evidence, which must not be confused with unknowns;
- missing evidence source;
- missing evidence date;
- missing evidence document object/reference;
- an omitted required entity-class row;
- polished narrative/summary text attempting to override unknown or missing row-level evidence;
- matrix artifact hash/version/reference staleness as separate tamper cases.

The expected blocking consequence must remain zero envelope rows, zero recipient rows, zero `ready_for_signature` transitions, and zero signature rows.

### V3M-R3 — empty-array normalization remains incomplete for `revisionScope`

Matrix v3 does normalize the four execution arrays named in the addendum — every empty `migrationRenumbering`, `negativeMutationProbes`, `databaseBacked`, and `rollbackChecks` array now has an analyzed-not-applicable rationale, including U9. That part passes.

However, U4 and U5 still have empty `revisionScope` arrays with no `revisionScopeRationale` or equivalent explanation. The prior successor requirement was to normalize empty-array rationale discipline across all units, not merely across four selected fields. This is material because an empty revision scope can mean either “no CGREL corrective requirement applies after analysis” or “the unit was not analyzed.” Those are not equivalent under revision-first doctrine.

A successor must either populate the applicable CGREL-NC corrective scope for U4/U5 or add an explicit analyzed rationale explaining why no itemized corrective scope applies while still preserving the universal rules that historical bytes are substrate inventory and re-derived execution evidence is required.

## 7. Non-blocking observations

The new `machineReadableProbeBindings` array is a useful partial overlay, but it is not a general schema versioned as such. Compliance does not make that a hard residual here because the prior V2M2-R1 correction expressly invited database-backed binding or explicit machine-binding for the two H0 probes. If matrix v4 touches the schema, it should version the binding schema and state whether unit-level arrays or probe-specific binding objects control when both exist.

U3 controlled-diff broadness remains acceptable only as queue-stage inventory. The addendum correctly states that exact authorized-file scope binds only at execution authorization time. That posture must survive any successor matrix.

## 8. Canon-scan and authorization posture

Through reviewed head `fe5153e362f5d8b357fe70b4a05ef898f54becf2`, Compliance scanned product-engineer's matrix-v3 correction, QA's G1 APC v1.0 machine-consumability review, emitter-v4 adversarial re-review evidence, run-2 preparation/provenance evidence, and related lane heartbeat/status evidence. None of that canon authorizes product-canon re-landing, implementation, migration reservation or renumbering, legal redline, generated legal-document revision, database mutation, or closure of C-1/C-2/C-2A/H-0.

The matrix remains a queue artifact only. The correct posture is therefore:

- additive evidence integrity preserved;
- V2M2-R2 closed;
- V2M2-R1 remains open in the narrowed successor form V3M-R1/V3M-R2;
- empty-array normalization is improved but incomplete as V3M-R3;
- no implementation or re-landing authorization created.

## 9. Required successor scope

A matrix v4 or additively superseding correction must:

1. preserve the exact full 34-probe primary inventory and the U3 `PURCH-C2-SCHEDULE` binding;
2. preserve the closed `SIGN-U7-SYNTH-PKG-ASSEMBLY` stable-ID correction;
3. correct V3M-R1 by binding `REL-H0-EXACTLY-ONE` to the complete exactly-one failure/pass fixture matrix identified above;
4. correct V3M-R2 by rebinding `REL-H0-UNKNOWN-BLOCKS` to related-party matrix unknown/missing-evidence facts rather than financing-election enum/version validation;
5. correct V3M-R3 by resolving or explicitly rationalizing U4/U5 empty `revisionScope` arrays under one consistent empty-array discipline;
6. preserve the eight global gates and fresh-evidence rule;
7. reconcile exact authorized file scope only after explicit authorization exists, without treating queue-stage controlled-diff classes as authorization.

Legal redline/document regeneration remains prohibited until authorized remediation landing occurs, Compliance verification probes flip at the remediated tip, Viktor adversarial review completes, and applicable legal/CTO authorization exists.
