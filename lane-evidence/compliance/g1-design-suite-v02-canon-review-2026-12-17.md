# Compliance canon review — G1 design-suite v0.2 hardening candidate

Date: 2026-12-17 UTC  
Lane: compliance — legal/canon steward, evidence-only  
Reviewed integration canon through: `97fff6899a232407ac0fb7a9c031006d1088eafd`  
Off-integration candidate branch tip: `7f91854c9f9b82b55c773ae238eb764d5254d254`  
Exact design commit reviewed: `05255884a88cc541913fde53d8531a123f42e6d0`  
Lane-evidence notice reviewed: `lane-evidence/software-factory/g1-design-suite-v02-hardening-2026-12-17.md` at the off-integration candidate tip  
Verdict: **substantial hardening-responsiveness PASS, but Compliance design adoption HOLD pending DS2-R1 through DS2-R5**

## 1. Scope and posture

This is an evidence-only Compliance review of software-factory's coordinated v0.2 G1 design-suite hardening candidate. The candidate comprises:

| Component | Path | Lines | Canonical LF SHA-256 | Canonical LF bytes |
|---|---|---:|---|---:|
| Shared canonical grammar v0.1 | `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` | 555 | `46104081ed3ddf7dbe36182c680bd19543f9f23ae5453f2d2476008592423a6e` | 33,312 |
| Source envelope v0.2 | `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | 542 | `b1b94ebee37bdda25e7fb9d0eceb2093b36ab31d6812a36a94ef5780c0a7af7d` | 34,390 |
| Canonical entity v0.2 | `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` | 432 | `bc67cc65bdf39ca115ff1f5c7dd5ae99c923777c7cee156feab3da7d79f69b72` | 37,622 |
| Snapshot resolver v0.2 | `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | 456 | `a487f55413124a2a6613cef980410bd559b757f634c080277c4ac8d60de11a5c` | 35,615 |

No product code, schema, migration, database DDL, test, script, resolver implementation, adapter implementation, generated legal document, authoritative legal source, database state, fixture oracle, or production write-back path was changed or authorized by Compliance. The candidate remains off integration.

This review does not reopen the narrow v0.3 hybrid-domain design-canon PASS. The exact v0.3 domain-contract and implementation-plan artifacts remain unchanged at the candidate. This review also does not authorize G1-DOM-00 closure, G1-DOM-01/G1-DOM-02/G1-DOM-05 implementation, migration ordering, batch/freeze landing, payroll, settlement, contract generation, signing, activation, worker classification, or legal-document regeneration.

## 2. Responsiveness determination

The v0.2 suite is a serious, coordinated response to the prior Compliance reviews. It is materially stronger than the v0.1 companions.

### 2.1 Source-envelope residuals

At design level, the v0.2 source envelope is responsive to GSE-R1 through GSE-R5:

- **GSE-R1:** review artifacts are typed as `ReviewArtifactRef | null`; controlled vocabularies replace many formerly loose values; wrong-kind/reviewerless/unknown-authority/wrong-scope/stale/hash-mismatched review artifacts fail closed.
- **GSE-R2:** payload hashes and batch control totals are bound to `HS-CANON-JSON-1`, deterministic tuple ordering, metadata inclusion, lowercase SHA-256, independent recomputation, and fail-closed mismatch behavior.
- **GSE-R3:** temporal scope uses `HS-TIME-1`, including canonical UTC, inclusive-start/exclusive-end intervals, central null-bound semantics, stale/out-of-scope failure, and separation of valid/source-event/ingestion time.
- **GSE-R4:** money is integer minor units plus controlled ISO-4217 currency; unitless/floating/ambiguous money fails closed; measurements use exact decimal/unit semantics.
- **GSE-R5:** envelope and payload correction lineage must be congruent, exactly resolvable, tenant/entity scoped, forward-only, and fail closed on dangling/cyclic/conflicting lineage.

These are design-responsive determinations only. They are not implementation probe closures.

### 2.2 Canonical-entity residuals

At design level, the v0.2 entity contract is substantially responsive to ENT-R1 through ENT-R6:

- **ENT-R1:** intrinsic party identity is separated from capacity assignments and role occupancy; multi-capacity parties, common principals, self-dealing risk, overlap actors, and merge/split lineage are expressly modeled.
- **ENT-R2:** source keys now include normalization profile/version/revision semantics, key rotation/reuse/retirement, exact-key idempotency, and cross-key identity separation.
- **ENT-R3:** temporal overlap uses controlled layer/scope keys plus canonical interval/null-bound semantics.
- **ENT-R4:** asserted relationship evidence is separated from derived relationship projections.
- **ENT-R5:** artifact necessity is matrix-driven and vague applicability discretion is expressly rejected.
- **ENT-R6:** sensitive-evidence access, purpose limitation, audit, retention, legal hold, privacy, backup/restore, export, and synthetic provenance are explicit.

These design responses remain subject to DS2-R2 through DS2-R5 below.

### 2.3 Snapshot-resolver residuals

At design level, the v0.2 resolver is substantially responsive to SSR-R1 through SSR-R6:

- **SSR-R1:** resolver composition is pinned to exact grammar/source/entity canonical LF hashes and prohibits v0.1 semantics/raw rows/convenience projections.
- **SSR-R2:** `VersionedFact.subjectRef` is now `CanonicalSubjectRef`; requester identity is `ActorRef`; fact identity is a controlled tuple; dimensions/fact kinds/assertions/scopes/purposes/reason codes use controlled vocabulary concepts.
- **SSR-R3:** `not_applicable` is a governed scoped/authorized/evidenced decision, with unsupported NA unable to produce `domain_complete` or downstream readiness.
- **SSR-R4:** `HS-SNAPSHOT-DIGEST-1`, `HS-CANON-JSON-1`, `HS-TIME-1`, deterministic ordering, null/decimal/timestamp treatment, grammar/policy versions, correction lineage, artifact/gate lineage, NA lineage, and synthetic test vectors are specified.
- **SSR-R5:** provenance/sensitivity classes, actor/purpose/tenant/scope authorization, minimum-necessary handling, sensitive-data restrictions, and read/replay audit are specified.
- **SSR-R6:** persisted snapshots are immutable/versioned projections with stale-use prohibitions, restatement lineage, retention/legal-hold/privacy treatment, backup/restore consistency, and replay-equivalent treatment for on-demand snapshots.

These design responses remain subject to DS2-R1, DS2-R2, DS2-R4, and DS2-R5 below.

## 3. Positive cross-suite canon alignment

Compliance specifically credits the following cross-suite controls:

1. The dependency direction now follows the Compliance matrix: shared grammar → source envelope → canonical entity → snapshot resolver.
2. Exact canonical LF SHA-256 pins are embedded downstream rather than floating branch references.
3. The exact v0.3 hybrid-domain artifacts are preserved unchanged.
4. Canonical serialization is schema-first RFC 8785/JCS-derived with stricter JSON, integer, array-order, null/absent, Unicode, and hash rules.
5. Canonical time uses UTC microsecond form, inclusive-start/exclusive-end intervals, empty-interval prohibition for state facts, and a central null-bound registry.
6. Canonical IDs are opaque immutable lowercase UUIDs; actor, subject, source-object, and external identity are conceptually distinct.
7. Source-key normalization includes explicit profiles/versions/revision semantics and provider key rotation/reuse/retirement treatment.
8. Provenance and sensitivity are first-class, with synthetic/mock/shadow/manual evidence barred from masquerading as live/reviewed evidence.
9. Artifact/review necessity is matrix-driven; wrong-kind and ordinary-document substitution is prohibited.
10. Asserted relationship evidence and derived relationship facts are conceptually separated.
11. Access, purpose limitation, minimum-necessary handling, audit, retention, legal hold, privacy pressure, backup/restore, export, and immutable lineage are all recognized as canonical concerns.
12. Contract-canon readiness remains compliance-controlled and activation gates remain owned by independent control planes.
13. High-risk company-truck observed-1099 activation remains blocked pending exact scoped qualified review and owning gate evidence.
14. The candidate repeatedly disclaims implementation, migration, activation, payroll, settlement, contract generation, signing, live write-back, and confidential oracle copying.

The HOLD below is therefore narrow but important: the suite has the right architecture, yet several cross-cutting grammars remain internally inconsistent or not implementation-reproducible.

## 4. Blocking hardening residuals

### DS2-R1 — `HS-VOCAB-1` is a requirement shell, not yet a versioned registry artifact

The grammar contract correctly says controlled vocabulary registries are versioned, immutable, and digest-relevant. However the actual registry content is not implementation-grade. Most controlled types are declared as aliases to `string`; scattered TypeScript unions in the documents are not a canonical registry. There is no concrete machine-readable registry artifact or appendix containing the initial values, semantic definitions, deprecation states, ownership, version identifier, canonical serialization, and registry digest.

Because vocabulary values participate in fact identity, digest inputs, artifact kinds, actor authority, provenance, sensitivity, scope, dimensions, reason codes, source systems, currencies, and gate semantics, this is not a cosmetic omission. Two implementations can currently choose different values while both claiming `HS-VOCAB-1`.

Required before adoption:

- publish the initial logical registry as an exact versioned artifact/appendix with canonical LF/JSON digest;
- define every initial value, semantic meaning, valid use context, deprecation/supersession state, and owning control plane;
- distinguish logical registry values from physical string representation;
- define change-control, migration/restatement, unknown-value fallback, and raw-external-value preservation rules;
- include registry version/digest in downstream fact, artifact, resolver, and digest identity.

Required probe: `G1-VOCAB-REGISTRY-ARTIFACT`.

### DS2-R2 — `ControlledScopeRef` remains raw and under-typed

`ControlledScopeRef` controls artifact scope, capacity assignment, role occupancy, fact scope, NA decisions, gate scope, overlap/layer identity, and resolver digest behavior. Yet it remains:

```ts
interface ControlledScopeRef {
  scopeKind: ControlledScopeKind;
  scopeValue: string;
  jurisdictionScope: string | null;
  validFrom: string | null;
  validThrough: string | null;
}
```

`scopeValue` is an uncontrolled string. That reintroduces display-label/convenience identity into exactly the field that is supposed to make scope canonical. A scope may need to reference a canonical arrangement, worker engagement, asset arrangement, party, artifact, population, jurisdiction, fact class, program, gate, or composition of those. A raw string cannot enforce tenant, kind, version, cardinality, or digest identity.

Required before adoption:

- replace `scopeValue: string` with a versioned structured scope-target union or typed references;
- define exact scope kinds, cardinality, required target fields, tenant enforcement, composition rules, and digest treatment;
- prohibit display names, external IDs, and free text as canonical scope targets;
- define how population/factual/arrangement/jurisdiction scopes differ and when composition is permitted;
- migrate every artifact, fact, capacity, NA, gate, overlap, and readiness use to the structured grammar.

Required probe: `G1-SCOPE-REFERENCE-GRAMMAR`.

### DS2-R3 — intrinsic party kind still lacks an unknown/unresolved state and adaptation remains vague

The v0.2 capacity/role model is a major improvement. However `partyKind` is limited to `person`, `business_organization`, `legal_entity`, or `external_organization`. There is no explicit unknown/unresolved intrinsic party kind, even though the adaptation table still includes `unknown/unresolved` parties and source evidence may establish that a party exists without yet establishing whether it is a person or organization.

Forcing one of the four intrinsic kinds can falsify identity before evidence exists. That conflicts with the suite's own unknown-first canon. In addition, the existing-row adaptation table still uses “`performance_drivers` only where semantically correct” without a versioned adaptation matrix defining what semantically correct means, who decides it, what evidence is required, and how conflicts are handled.

Required before adoption:

- add explicit unknown/unresolved intrinsic party-kind representation or prohibit canonical-party creation until intrinsic kind is evidenced;
- define evidence required to promote unknown intrinsic kind to person/business/legal entity/external organization;
- publish a versioned existing-row adaptation matrix by row type, capacity, evidence, authority, conflict behavior, and prohibited inference;
- preserve unknown intrinsic kind as blocking for dependent classification/independence/activation uses;
- ensure capacity multiplicity does not become a workaround for unknown intrinsic identity.

Required probe: `G1-PARTY-KIND-UNKNOWN-ADAPTATION`.

### DS2-R4 — derived-relationship digest and input/output schema are incongruent

`HS-REL-DERIVE-1` correctly separates asserted evidence from derived facts, but the derivation identity grammar is internally inconsistent:

1. `inputRelationshipEvidenceIds` is only `string[]`; it does not carry input evidence revision, correction-chain identity, payload hash, valid/observation time, or artifact hash lineage.
2. The digest rule says input evidence IDs/revisions/artifact hashes are included, but the interface does not represent those revisions/hashes for relationship evidence inputs.
3. `derivedValue` is typed as `unknown`, so the output has no canonical schema.
4. The digest-input sentence omits `derivedValue` itself, meaning materially different derived outputs could share the same stated input digest if only inputs/policy/time/subject are hashed.
5. `sourceLineage` is present, but it is not a substitute for exact input-fact/evidence revision identity.

This undermines the reproducibility and tamper-evidence purpose of derived relationship facts.

Required before adoption:

- introduce typed derived-input references carrying evidence/fact ID, exact revision/correction-chain/payload hash, artifact refs, valid/observation times, and tenant/scope identity;
- define versioned schemas for each `derivationKind` and `derivedValue` rather than `unknown`;
- include canonical derived output in the derivation digest;
- define deterministic input ordering and duplicate/correction handling;
- require synthetic non-confidential derivation digest test vectors.

Required probe: `G1-REL-DERIVE-DIGEST-CONGRUENCE`.

### DS2-R5 — access denial, redaction, suppression, and audit-reference semantics are inconsistent

The resolver states both that unauthorized purpose/scope access is a request error and that unentitled facts may be excluded/redacted according to access policy “rather than silently treated as absent.” It does not define when the result is a hard request error versus a partially redacted successful resolution. `DimensionResolutionState` has no `redacted` or `suppressed` state, and the initial reason-code vocabulary has no machine-readable access/redaction/suppression codes. Consumers may therefore be unable to distinguish genuinely missing evidence from evidence withheld for authorization or confidentiality reasons.

`accessProjectionDigest` appears in the result interface but is not defined elsewhere. `requestAuditRef` is supplied on the request even though the sensitive-read audit event may be created by the resolution itself; the lifecycle/ordering of that reference is circular or at least unspecified.

Required before adoption:

- publish an exact access-decision matrix for hard denial, purpose-limited redaction, suppression, and successful partial resolution by actor/purpose/sensitivity/dimension;
- add machine-visible redacted/suppressed states or controlled reason codes where partial resolution is permitted;
- prohibit consumers from treating redacted/suppressed facts as unknown evidence absence;
- define `accessProjectionDigest` inputs, versioning, and relationship to `snapshotDigest`;
- define audit-event creation/ordering and remove circularity from request/result audit references;
- define whether unauthorized access to the subject itself differs from unauthorized access to individual sensitive dimensions.

Required probe: `G1-ACCESS-REDACTION-SEMANTICS`.

## 5. Required acceptance probes

Before Compliance can upgrade the coordinated suite from hardening-responsive baseline to design-canon acceptance, the following probes must exist and pass against the exact revised candidate and any future implementation:

| Probe | Minimum acceptance meaning |
|---|---|
| `G1-VOCAB-REGISTRY-ARTIFACT` | Initial controlled vocabularies are exact versioned/digested registry artifacts with semantics, ownership, deprecation, migration, unknown handling, and digest participation. |
| `G1-SCOPE-REFERENCE-GRAMMAR` | Scope targets are structured, typed, tenant-safe, versioned, digestible, and free of display-name/free-text canonical identity. |
| `G1-PARTY-KIND-UNKNOWN-ADAPTATION` | Unknown intrinsic party kind cannot be falsified; promotion evidence and exact existing-row adaptation rules are versioned and fail closed. |
| `G1-REL-DERIVE-DIGEST-CONGRUENCE` | Derived relationship inputs carry exact revision/hash lineage, derived outputs are schema-controlled, and output/input/policy/time/subject all participate reproducibly in derivation digests. |
| `G1-ACCESS-REDACTION-SEMANTICS` | Hard denial, redaction, suppression, partial resolution, reason codes, access-projection digest, and audit lifecycle are exact and non-ambiguous. |

These are design/implementation acceptance controls. They do not authorize implementation during the freeze and do not supersede CTO/architecture ownership of reason codes, persistence policy, audit-event shape, migration ordering, or batch adjudication.

## 6. Mechanical verification performed

Compliance probe: `probe-g1-design-suite-v02.py`  
Observed result: **96/96 checks passed, 0 failed**  
Probe output artifact: `g1-design-suite-v02-probe.txt`  
Probe stderr artifact: `g1-design-suite-v02-probe-stderr.txt`

Mechanically verified facts include:

- exact off-integration branch tip `7f91854c9f9b82b55c773ae238eb764d5254d254`;
- exact design commit `05255884a88cc541913fde53d8531a123f42e6d0`;
- all four design files retrievable at the design commit;
- exact line counts, canonical LF SHA-256 digests, and byte lengths matching the software-factory notice;
- all four files absent from integration `HEAD`;
- exact v0.3 domain-contract and implementation-plan hashes unchanged;
- source pins grammar; entity pins grammar/source; resolver pins grammar/source/entity;
- required hardening/probe/dependency tokens present;
- confidential-oracle value patterns and placeholder markers absent;
- structural evidence for DS2-R1 through DS2-R5 present;
- Compliance evidence commits did not alter frozen/product or controlled legal-package surfaces.

The digests above use canonical LF/git-blob bytes, not incidental Windows CRLF working-copy bytes. Mechanical agreement is evidence integrity only, not approval.

## 7. Canon scan/currentness posture

Canon through reviewed integration head `97fff6899a232407ac0fb7a9c031006d1088eafd` was scanned. Newer visible artifacts included scanner v19 failures, semantic freeze-classifier ratification, canonical-name binding repairs, Gate-C replay evidence, batch/critical-path updates, RT-G24V-01 repair assignment, and fleet health/documentation updates. None superseded the compliance two-track mission or authorized product/legal regeneration.

The controlling freeze posture remains in effect. Product-engineer's C-1/C-2/C-2A/H-0 canon-compliance repair has not landed in the controlled implementation surface, so legal redline/document regeneration remains prohibited.

## 8. Compliance conclusion

The v0.2 suite is a substantial and credible response to the prior Compliance reviews. It now has the correct dependency architecture, exact upstream hash pinning, canonical serialization/time/identity/source-key grammar, provenance/sensitivity/access lifecycle, artifact necessity matrix, asserted-vs-derived relationship separation, governed NA treatment, reproducibility-digest posture, and immutable snapshot persistence constraints.

Compliance therefore grants a **hardening-responsiveness PASS**: the candidate is directionally responsive to GSE/ENT/SSR as a design baseline. However, Compliance must continue to **hold design adoption** until DS2-R1 through DS2-R5 are corrected in an exact revised candidate. The remaining defects are cross-cutting implementation-grade inconsistencies: vocabulary registry content, structured scope identity, unknown party kind, derivation digest congruence, and access/redaction semantics.

This review authorizes no implementation, landing, migration, schema DDL, resolver construction, adapter construction, activation, payroll, settlement, contract generation, signing, legal-document regeneration, or production use. It is evidence-only legal/canon review.
