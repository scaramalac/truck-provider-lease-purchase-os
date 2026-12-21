# Compliance canon review — G1 source-envelope/import contract v0.1

Date: 2026-12-17
Lane: compliance / legal-canon steward
Reviewed integration head: `9247c72fe846c606a5dadd1e8ff05bde2e19acac`
Reviewed off-integration design candidate: `a55de89ed65ae9266c3b98d8615464cca3ab810e` on `devin/g1-domain-contract-v02-hardening`
Reviewed artifact: `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md`, canonical LF/git-blob SHA-256 `e055a752d346ac66f8632ad868ecee9f80215acbc105e11bc1e01140e041dc27`, 489 lines, 26,034 bytes
Review posture: independent evidence-only review. No product code, schema, migration, legal source, generated legal document, fixture implementation, source adapter, or database state was modified.

## 1. Verdict

The v0.1 source-envelope/import contract is a strong and substantially canon-aligned design direction. It correctly preserves the exact Compliance-reviewed v0.3 hybrid-domain artifacts, remains additive/off-integration, uses the existing integration foundation rather than inventing a second data fabric, and states the central evidence boundaries: read-only ingestion, observation-is-not-activation, external IDs are not identity, unknown stays unknown, evidence is not approval, replay safety, forward-only corrections, tenant isolation, payroll/settlement channel separation, related-party evidence discipline, immutable artifact identity, and no production write-back.

Compliance verdict: **conditional design-canon PASS-with-required-amendments**. The contract is directionally suitable as the design companion for `G1-DOM-05`, but it is not yet implementation-grade canon acceptance. Five hardening residuals — GSE-R1 through GSE-R5 — must either be amended in a v0.2 design candidate or converted into explicit CTO/architecture-approved implementation-blocking acceptance constraints before `G1-DOM-05` can be treated as canon-ready.

This review does not close `G1-DOM-05`, does not close any HDC or hybrid probe, does not authorize implementation, does not authorize adapter or migration work, and does not alter the hard-freeze/batch posture. It also does not weaken the prior requirement that product-engineer's C-1/C-2/C-2A/H-0 remediation must land and be independently verified before hybrid-aware legal/workflow bridging.

## 2. Mechanical evidence

Primary probe: `probe-g1-source-envelope-canon.py`
Observed result: **89/89 checks passed, 0 failed**, exit `0` (`g1-source-envelope-canon-probe.txt`).

The probe verified, without emitting confidential oracle values:

- the software-factory notice exists on integration and expressly disclaims Compliance acceptance;
- the candidate increment from exact v0.3 SHA `a888272018ffe7f72ad741db603ed6e5ac4e1070` to `a55de89ed65ae9266c3b98d8615464cca3ab810e` adds exactly `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` plus the software-factory lane-evidence notice;
- the full candidate branch touches no `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, or `legal-package/` path;
- the exact v0.3 domain-contract and implementation-plan canonical LF digests remain unchanged:
  - domain contract `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2`;
  - implementation plan `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec`;
- the source contract canonical LF digest, line count, byte length, and Windows-CRLF working-copy digest match software-factory's evidence;
- required source-envelope, entity-payload, capability-class, mapping, correction, hash, validation, confidentiality, payroll/settlement separation, related-party evidence, artifact-kind, and no-writeback controls are present;
- the validation contract contains fourteen numbered requirements;
- the mechanical facts underlying GSE-R1 through GSE-R5 are present as described in section 4;
- no long confidential oracle markdown lines or fixture descriptions were copied into the candidate;
- controlled contract-generation, legal-package, C-1/C-2/C-2A/H-0 implementation, hybrid-docs, and V5 fixture-harness scopes remain unchanged at the reviewed integration head.

Currentness evidence: `g1-source-envelope-currentness-2026-12-17.txt`.

## 3. Positive canon alignment

### 3.1 Additive posture and artifact hygiene

The most important procedural control is that software-factory did not mutate the exact v0.3 artifacts after Compliance's scoped design PASS. It initially made small cross-reference edits, then deliberately reverted them and queued this contract as an additive companion. That is the correct evidence posture: exact reviewed artifact identity remains stable, and the new document receives its own review.

Although the CTO has clarified that prose `docs/` outside `docs/evidence/` is not literally frozen, this candidate affects canonical evidence semantics. Keeping it off-integration pending explicit review/disposition is the safer and correct posture.

### 3.2 Correct source/import boundaries

The contract is aligned with evidence canon in these respects:

- ingestion is read-only and no capability class authorizes production write-back;
- source observation is only evidence, never activation, classification, contract readiness, payroll execution, settlement posting, or external operations permission;
- external IDs remain source metadata resolved through explicit tenant/source/entity mapping rather than canonical identity;
- unresolved/proposed/rejected/conflicted mappings are explicit, visible, and non-defaulting;
- replay of the same tenant/provider/environment/entity/external ID/revision/hash is a no-op reconciliation, while changed payload bytes become conflict/correction candidates;
- corrections are forward-only and preserve prior observation lineage;
- payroll records never project as contractor settlement facts, and contractor settlement evidence never projects as payroll wages;
- observed 1099 evidence never becomes independent-contractor approval or legal classification;
- missing material financial coverage produces materially incomplete financial truth, not zero cost;
- synthetic/mock evidence cannot masquerade as live external evidence;
- confidential V4/V5 oracle material remains host-local.

### 3.3 H-0/related-party alignment

The contract correctly carries forward the v0.3 related-party evidence posture: explicit false/zero/empty facts require evidence source/date/document lineage; omission is unknown rather than evidenced absence; raw evidence documents and qualified review artifacts are distinct; overlap roles and decision-independence facts are machine-visible; artifact existence alone does not create execution permission. It also correctly states that imported party-relationship evidence does not itself create the transaction-scoped TP-LP-048 artifact or related-party execution permission.

### 3.4 Artifact immutability alignment

The contract correctly requires artifact kind preservation, exact SHA-256 artifact hashes, canonical serialization identity, supersession lineage, reviewer identity/authority/scope/validity for review use, and fail-closed treatment when artifact bytes mutate under the same reference. It also correctly separates signed elections, generated documents, financing elections, related-party matrices, approval artifacts, and classification review artifacts as non-interchangeable artifact kinds.

## 4. Required hardening residuals

### GSE-R1 — Review-artifact type separation is not structurally preserved in the source payload

`PartyRelationshipEvidencePayload.reviewArtifactRef` is typed as `ImmutableArtifactRef | null`, and the source contract does not use `ReviewArtifactRef` anywhere. This is weaker than the exact v0.3 domain contract, where `ReviewArtifactRef` extends `ImmutableArtifactRef` and carries reviewer identity, non-unknown reviewer authority, factual/arrangement/population/jurisdiction scope, valid time, and immutable review lineage.

The generic `ArtifactEvidencePayload` does contain reviewer fields, and validation requirement 9 correctly rejects signed/generated/financing/matrix artifacts as classification reviews. That is positive but insufficiently structural: artifact kind is a raw string, reviewer-requiredness is not conditional in the type shape, and a review/approval artifact can be represented without the compiler/schema making the required review fields explicit.

Required amendment or implementation-blocking constraint:

- relationship-evidence review references must be `ReviewArtifactRef | null` or the exact physical/schema equivalent;
- artifact kind, reviewer authority, relationship type/direction, ownership type, overlap roles, and decision-independence scopes must use controlled vocabularies or fail-closed unknown mappings;
- wrong-kind, reviewerless, unknown-authority, wrong-scope, stale, or hash-mismatched review artifacts must fail closed;
- negative probes must prove that signed elections, generated documents, financing elections, related-party matrices, and ordinary immutable evidence documents cannot satisfy qualified review/approval artifact slots.

### GSE-R2 — Canonical hash and control-total grammar is underspecified

The envelope says `payloadHash` is SHA-256 over the named canonical serialization, but the contract does not define a versioned canonicalization grammar or the fail-closed treatment of unsupported/mismatched serialization versions. The batch rule requires a control-total hash over `(entity kind, source object ID, source revision, payload hash)` tuples in deterministic order, but does not specify the hash algorithm for that control-total construction, canonical tuple encoding, separator/escaping rules, ordering collation, inclusion/exclusion of batch metadata, or cross-implementation comparison format.

Required amendment or implementation-blocking constraint:

- define a versioned canonical serialization grammar, preferably an explicit canonical JSON/versioned byte grammar;
- require SHA-256 over those canonical bytes for payload and control-total hashes unless CTO/architecture ratifies another explicit algorithm;
- define deterministic tuple encoding, ordering, escaping, batch-metadata binding, and mismatch behavior;
- unsupported serialization versions, malformed tuples, mismatched count/hash, or cross-implementation hash disagreement must fail closed;
- the acceptance probe must recompute hashes independently rather than trusting producer-emitted hashes.

This is consistent with the CTO's broader grammar-first evidence-boundary doctrine: evidence inputs need a bounded verifiable grammar, not unbounded producer-controlled structure.

### GSE-R3 — Temporal scope enforcement is not probe-complete

The contract correctly distinguishes source-event time, ingestion time, and operational valid time, and worker-engagement rules say missing valid-time evidence remains unresolved. However the validation contract does not contain explicit positive/negative controls for stale, wrong-scope, null-validity, or out-of-range evidence across all entity kinds. Terms evidence says out-of-scope terms do not become approved canon, but the source-envelope projection rules do not state a uniform fail-closed temporal rule.

Required amendment or implementation-blocking constraint:

- null `validFrom`/`validThrough` must have explicit semantics by entity kind: unknown/open-ended only where canon permits, otherwise unresolved;
- source evidence outside the requested valid time must not satisfy dependent domain facts or gates;
- stale/expired review, artifact, terms, authority, and relationship evidence must remain visible but must not satisfy current readiness;
- valid-time, source-event time, and ingestion-time mismatches must be independently probed;
- every snapshot fact depending on time must carry the applicable valid interval or unresolved state.

### GSE-R4 — Exact money/measurement unit validation is not probe-complete

The payroll section correctly requires integer minor units and explicit currency, and null amount is unknown rather than zero. But the validation contract does not include a negative control proving that an amount without currency, currency without a controlled/ISO vocabulary, or a unitless/floating amount fails closed. Financial cost coverage repeats `amountMinorUnits` and `currency` but does not restate the explicit-currency rule. Hours, miles, percent bases, and other measurements do not yet have explicit unit/scale/exact-decimal semantics.

Required amendment or implementation-blocking constraint:

- non-null monetary amounts require explicit controlled/ISO currency; unitless or ambiguous money fails closed;
- floating-point money is prohibited in canonical projection; integer minor units are authoritative;
- hours, miles, percentages, and other measurements require explicit units, scale/precision, and exact decimal/integer representation appropriate to the source canon;
- missing measurements remain unknown, not zero;
- positive and negative validation must cover payroll, cost-coverage, and correction/replay paths.

### GSE-R5 — Correction-reference congruence is underspecified

The envelope has `correctionOf`, while the payroll payload also has `correctionOfPayrollRecordExternalKey`. The contract does not state what happens when those references disagree, when one is present without the other, when the target is missing, or when correction lineage cycles/duplicates. Silent divergence could create inconsistent replay and historical-lineage behavior.

Required amendment or implementation-blocking constraint:

- envelope-level and payload-level correction references must be congruent when both exist;
- a payload-specific correction reference must resolve to exactly one prior source envelope in the same tenant/source/entity scope;
- dangling, cross-tenant, wrong-entity, cyclic, duplicate, or conflicting correction references must fail closed/quarantine;
- correction acceptance must preserve both the source revision lineage and the derived snapshot/artifact supersession lineage.

## 5. Open decisions — Compliance assessment

The source contract's open-decision list is correct as far as it goes. Compliance agrees that CTO/architecture must disposition the physical schema posture, source-object vocabulary ownership, manual CSV authority, document/malware-control integration, mapping approval authority, control-total windows, and migration ordering. Migration numbering remains exclusively migration-steward business.

Compliance adds that the following must be dispositioned or explicitly constrained before implementation is considered canon-ready:

1. review-artifact/artifact-kind controlled vocabulary and schema typing;
2. canonical serialization/control-total grammar ownership;
3. valid-time semantics by entity kind;
4. exact money/measurement unit vocabulary and scale;
5. correction-congruence rules.

None of these is a reason to reject the v0.1 design direction. They are the difference between a strong architecture note and an implementation-grade canon contract.

## 6. Acceptance probes required

| Probe/control | Required disposition |
|---|---|
| `G1-SRC05-CANON-DISPOSITION` | Open. v0.1 is directionally aligned but requires GSE-R1 through GSE-R5 amendment or explicit CTO/architecture-approved implementation-blocking constraints. |
| `G1-SRC-REVIEW-ARTIFACT-TYPE-SEPARATION` | Required. Prove typed review/immutable artifact separation, controlled vocabularies, reviewer authority/scope/validity, and wrong-kind/reviewerless/hash-mismatch fail-closed behavior. |
| `G1-SRC-CANONICAL-HASH-GRAMMAR` | Required. Independently recompute payload and batch control-total hashes under the versioned canonical grammar; malformed/unsupported/mismatched forms fail closed. |
| `G1-SRC-VALID-TIME-SCOPE` | Required. Prove null/stale/out-of-range/wrong-scope evidence remains unresolved or blocked and never satisfies dependent facts or gates. |
| `G1-SRC-EXACT-UNITS` | Required. Prove exact integer-minor-unit money with explicit currency, no floating/unitless money, exact measurement units/scale, and null-as-unknown behavior. |
| `G1-SRC-CORRECTION-CONGRUENCE` | Required. Prove envelope/payload correction references agree, resolve exactly once, preserve lineage, and fail closed on dangling/cyclic/conflicting references. |
| Existing 14 v0.1 validation requirements | Directionally correct and must remain. They are necessary but not sufficient until the above probes are added. |

## 7. Bottom line

The v0.1 source-envelope/import contract is the right additive design direction and is materially better than ad hoc import inference. It preserves the exact v0.3 reviewed artifacts, respects confidential-oracle boundaries, and correctly states the central payroll/settlement, classification, activation, mapping, correction, tenant-isolation, and no-writeback controls.

Compliance nevertheless does not treat it as implementation-grade yet. GSE-R1 through GSE-R5 are targeted, bounded hardening items: review-artifact typing/vocabulary, canonical hash/control-total grammar, temporal scope probes, exact unit validation, and correction congruence. A v0.2 candidate that resolves those items without weakening the existing controls would be a strong basis for renewed Compliance review.

No implementation is authorized. Product-engineer C-1/C-2/C-2A/H-0 repair remains absent from the controlled implementation surface, and legal redline/document regeneration remains prohibited.
