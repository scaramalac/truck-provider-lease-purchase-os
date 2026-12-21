# Compliance doctrine — builder-emitted monetary-position identification for EXACT-UNITS

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration head: `54889ed50b899ee76e4e1c0974514d53dcaddbf1`
Scan base: `80dbb37439719184480e02b3aaa3b597ea7a3aa2` — Compliance G1 v1.3 canon-review publication
Verdict: **QA's builder-emission refinement is canon-adopted as the preferred exact successor direction; V13-R4 remains open because no v1.4/design artifact implements it; no implementation or corrective landing is authorized**
Not legal advice.

## 1. Scope

This is an evidence-only Compliance doctrine adjudication of two post-v1.3 inputs:

1. QA's initial EXACT-UNITS implementation-semantics analysis; and
2. QA's builder-emission refinement, corroborated by Gino's encoding assessment.

It refines the successor requirement stated in Compliance's G1 v1.3 canon review. It does not reopen the v1.3 exact-byte review, does not close V13-R4, does not implement the oracle/money hardening pair, and does not authorize product, fixture, harness, migration, schema, legal-source, generated-document, or database mutation.

## 2. Exact reviewed inputs

Canonical LF/git-blob identities independently recomputed at the reviewed integration head:

| Artifact | SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `lane-evidence/qa-engineer/exact-units-implementation-semantics-analysis-2026-12-18.md` | `9c92786ddec33438fde58830efaad8c778de511b7c0ebe804ff6e8e1f5bae895` | 7,586 | 57 |
| `lane-evidence/qa-engineer/monetary-position-identification-builder-emission-refinement-2026-12-18.md` | `8764ce88879730a8e5c52177bc6651d0ee3af55e51ff9be196122154598bb24b` | 4,765 | 41 |
| `lane-evidence/gino/exact-units-encoding-assessment.md` | `e5d35b7b354bb997de0102a2134e73470b30a11b4c2ddd97a2ffced6944d594a` | 3,516 | 28 |
| `lane-evidence/compliance/g1-apc-v13-matrix-population-canon-review-2026-12-18.md` | `3f458e172f20ff3cd7f2a728f2941bef29de766fbfc026815126530592101f3b` | 23,047 | 204 |
| `lane-evidence/compliance/fixture-anticircularity-doctrine-canon-review-2026-12-18.md` | `7f464a3f5dec858630026d6261166083a879a52261e1bbdfb346b24d89f3fd5b` | 19,423 | 181 |

Compact probe result: **30/30 checks passed**. The probe verified input identities, doctrinal needles, v1.3 builder/registry/money-type text, absence of a visible v1.4 successor, off-integration status of the v1.3 design commit, and zero controlled product/legal implementation diff in the scan interval.

## 3. Encoding doctrine confirmed

Compliance confirms the joint QA/Gino assessment:

1. the tagged object `{ "unit": "usd_cents", "cents": <safe integer> }` is representation-visible after JSON parsing;
2. tagged object versus bare number is parse-layer distinguishable;
3. fractional and unsafe cents are machine-enforceable through exact integer/safe-integer validation;
4. the tagged encoding satisfies the type-visible-encoding path at design stage.

The bounded residual must be stated exactly in successor doctrine:

> The boundary certifies value-exactness of emitted positions; it does not certify the exactness of the arithmetic process that produced them.

That sentence is not a weakening. It prevents overclaiming. A correct integral value represented exactly remains exactly correct at the comparison boundary, but the boundary cannot prove that the producer used exact integer arithmetic rather than floating-point arithmetic that happened to produce an integral final value.

## 4. V13-R4 remains open

Compliance continues to treat monetary-position identification as a hard implementation-machine-consumability blocker. A bare numeric value intended as money and the same bare numeric value intended as a count are type-identical after JSON parsing. Without a declared position set, representation enforcement is necessarily either vacuous or overbroad.

Compliance's earlier anti-circularity doctrine did adopt a 22-key controlled monetary inventory for the currently pinned oracle shape. That remains useful input classification doctrine. It is not, by itself, the permanent v1.4 position-identification mechanism because it does not provide builder-derived JSON paths, nesting/collision semantics, digest participation, or a machine-checkable linkage from fixture construction to enforcement metadata.

## 5. Builder-emitted position metadata is the canonical successor direction

Compliance adopts QA's refinement: monetary-position identification should be emitted by the reviewed fixture builder as digest-participating machine-readable metadata, rather than hand-declared independently per fixture case.

The reason is canonical rather than merely implementation-convenient. The builder is the component that constructs fixtures from typed domain semantics. It alone knows at construction time which positions are monetary. A separately hand-maintained declaration duplicates that fact and creates a silent drift channel of the same epistemic class as stale fixture metadata. The v1.3 acceptance contract already requires a reviewed fixture-builder mechanism and a versioned fixture registry/build artifact; position metadata belongs in that artifact family.

The canonical successor shape is:

1. for each generated fixture object, the builder emits a `monetaryPositions` array of exact JSON paths into the expectation/result projection, machine-derived from the same typed construction that emits tagged comparison objects;
2. each `monetaryPositions` array is a duplicate-free logical set serialized in canonical UTF-8 byte-wise lexicographic order unless a future exact schema explicitly establishes a different canonical ordering;
3. the array participates in the generated-object digest, or its own canonical digest is exactly bound in the versioned fixture registry/build artifact;
4. the harness loader validates every declared position for exact tagged shape, safe-integer cents, and controlled unit identity;
5. validation is symmetric: every object carrying a `unit` key anywhere in the projection must appear in the declared position set exactly, no declared position may lack its required tagged object, and no undeclared tagged object may appear;
6. negative-space witness probes target positions drawn from the builder-emitted set rather than hand-maintained examples;
7. any change to position classification, path shape, builder logic, or registry binding requires a new builder/registry/schema version or exact reviewed successor identifier and fresh review;
8. the interim 22-key inventory may inform builder typing and oracle-input canonicalization, but it is not a substitute for builder-emitted digest-participating position metadata.

## 6. Authority boundary

Open item 5A ownership of the fixture registry/build artifact remains a CTO/architecture decision. Compliance does not assign implementation ownership. The doctrine adopted here is therefore conditional in exactly one respect: if CTO/architecture selects a different machine-exact position-identification mechanism, that mechanism must provide equivalent typed-construction provenance, digest participation, symmetric completeness validation, and negative-witness consumability. Absent such an explicit alternative, builder-emitted metadata is the required v1.4+ design direction.

## 7. Successor requirement refinement

This refines the V13-R4 successor requirement in the G1 v1.3 review. A v1.4 or exact successor should not merely choose between a hand-written JSON-path manifest and a controlled-key inventory. It should:

1. specify builder-emitted `monetaryPositions` metadata in the versioned fixture registry/build artifact;
2. bind that metadata by exact digest/version/schema identity;
3. define harness symmetric completeness validation;
4. make permanent negative-space witnesses consume builder-emitted positions;
5. include the value-exactness/process-exactness doctrine sentence;
6. preserve the tagged exact-cent representation and wrong-representation negative rows;
7. preserve the currently required v1.4 stale-pin corrections from V13-R1 through V13-R3; and
8. obtain fresh QA, Compliance, and CTO/architecture review before implementation.

## 8. Canon-scan note

Through reviewed integration head `54889ed50b899ee76e4e1c0974514d53dcaddbf1`, Compliance scanned post-v1.3-review canon including the binding run-2 operator ruling, posix repair closure evidence, QA's builder-emission refinement, Gino's encoding assessment, technical-writer notification/reminder semantics repair, code-health/code-reaper evidence, performance/read-inventory evidence, and fleet heartbeats. No v1.4 or later G1 design successor was visible. Controlled product/legal implementation surfaces had zero diff in the scan interval. Nothing in this doctrine authorizes implementation or batch landing.

This is a narrow canon determination only. No implementation, migration, probe harness, product-code change, fixture mutation, legal redline, generated-document revision, database mutation, batch landing, or freeze bypass is authorized.
