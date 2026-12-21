# Compliance canon review — G1 canonical entity contract candidate

Date: 2026-12-17 UTC  
Lane: compliance — legal/canon steward, evidence-only  
Reviewed integration canon through: `534d573c2e1a72e4a9df04c0dad3e40902547cf3`  
Candidate reviewed: `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` at exact off-integration candidate-tip SHA `9ffd968868fa30f5e53b64409ef507e34e8fefce`  
Candidate SHA-256 (canonical LF/git-blob bytes): `5ea0eac41cf45bb9ef5b63fdaf9cc5412549e2bab97bd3e2259b3771196edd43`  
Candidate size/shape: 337 lines; 24,832 canonical LF bytes  
Lane-evidence notice reviewed: `lane-evidence/software-factory/g1-canonical-entity-contract-2026-12-17.md`  
Verdict: **canon-aligned entity-topology baseline, but Compliance design adoption HOLD pending ENT-R1 through ENT-R6**

## 1. Scope and posture

This is an evidence-only Compliance review of software-factory's additive G1 canonical entity contract candidate. It is not product implementation, schema/migration approval, resolver implementation approval, CTO/architecture disposition, batch/freeze adjudication, legal advice, or authorization to land the candidate on integration.

No product code, schema, migration, database DDL, test, script, authoritative legal source, generated legal document, database state, fixture oracle, or production write-back path was changed by Compliance. The candidate remains absent from integration `HEAD` and is reviewed only at the exact off-integration SHA above.

This review composes with:

- `hybrid-operating-model-canon-review-2026-12-17.md` — original HDC-R1 through HDC-R4 residuals;
- `g1-dom00-oracle-hardening-canon-review-2026-12-17.md` — Compliance design-canon PASS for the exact v0.3 hybrid-domain hardening candidate as a response to HDC-R1 through HDC-R4;
- `g1-source-envelope-canon-review-2026-12-17.md` — GSE-R1 through GSE-R5 residuals for source-envelope v0.1;
- `g1-snapshot-resolver-canon-review-2026-12-17.md` — SSR-R1 through SSR-R6 residuals for snapshot-resolver v0.1;
- `contract-generation-remediation-spec-2026-12-16.md` — controlling C-1/C-2/C-2A/H-0 remediation canon.

## 2. Positive canon alignment

The candidate is directionally strong and avoids several common schema-design failure modes. Compliance specifically credits these controls:

1. **Opaque tenant-scoped canonical identity.** External IDs, names, tax identifiers, emails, VIN fragments, and display labels are not primary identity.
2. **Existing systems of record remain authoritative.** The design avoids destructive consolidation of legal-entity, contractor, driver, equipment, program, contract, settlement, evidence, and integration tables.
3. **No unsafe polymorphic party identity.** Contractor businesses and human workers are not interchangeable merely because both can be parties.
4. **Tenant-aware references.** Cross-tenant references fail closed, with tenant-aware composite foreign keys or equivalent structural enforcement required later.
5. **Forward-only correction.** Corrections add linked revisions/facts and never mutate signed artifacts, posted financial records, historical observations, or prior snapshot lineage.
6. **Unknown is first-class.** Missing classification, relationship, payer, jurisdiction, compensation, ownership/control, authority, or artifact facts are not false, zero, independent, approved, or ready.
7. **No activation boolean.** Source observation, synthetic analysis, contract generation, signing, payroll, settlement posting, external operations, termination, suspension, and correction transitions remain separate gate decisions.
8. **Artifact identity exactness.** Artifact references require kind, ID, version, lowercase SHA-256 hash, canonical serialization, scope, valid time, and supersession lineage.
9. **No blanket backfill.** Existing rows cannot be mass-labeled observed-1099, independent-contractor, W-2, independent, or classification-reviewed without row-level evidence.
10. **Worker engagement separation.** Worker, engaging party, payer, compensation version, classification review, source lineage, and related arrangement remain independent facts.
11. **Asset-fact separation.** Title owner, possession/control party, lessee, lessor, lienholder, and operating-authority party remain independent; possession/control never implies ownership.
12. **Program/version immutability.** Terms versions are immutable, corrections create new versions, and terms approval is not worker classification, contract generation, payroll, settlement, or activation approval.
13. **Relationship evidence topology.** Direction, subject/related/through parties, chain parentage, tri-state facts, ownership basis points, overlap roles, decision-independence scopes, evidence lineage, circular-chain fail-closed behavior, and required matrix-party-class failure are represented.
14. **Artifact non-interchangeability.** Signed elections, generated documents, financing elections, related-party matrices, templates, gate evidence, payroll records, intake documents, and classification review artifacts are not interchangeable.
15. **Compliance-controlled readiness separation.** `ContractCanonReadiness` remains a projection of the compliance-controlled path; the hybrid entity layer must not independently derive package applicability, elections, matrix completeness, related-party execution permission, signing blockers, or counsel/business approval.
16. **Source mapping and replay.** Source-key lineage, idempotent replay, changed-payload correction/conflict behavior, and quarantined unresolved/proposed/rejected/conflicted mappings are explicit.
17. **High-risk observed-1099 posture.** Company-fleet observed-1099 activation requires exact scoped qualified review and owning gate evidence; new activation remains blocked pending such review.

These are substantial canon-alignment controls. The HOLD below concerns missing implementation-grade identity, temporal, relationship-derivation, artifact-applicability, and data-governance precision—not the overall direction.

## 3. Blocking hardening residuals

### ENT-R1 — party identity, capacity, and role-overlap identity are conflated

The candidate treats `partyType` as a single party attribute. Real-world parties can participate in multiple legally relevant capacities: a natural person may be a worker, owner, officer, manager, control person, guarantor, family/proxy/nominee, or decision-influence actor; a contractor business may also be an equipment owner, lessor, financing participant, or related party. A single `partyType` risks hard-coding one capacity as identity and either duplicating the same real-world party or erasing legally material overlapping capacities.

The relationship topology also does not identify the actual overlapping actor behind officer/director/manager/control-person overlap roles. `overlapRoles` records role labels, but not the natural person or entity who occupies those roles across the subject and related parties. Requiring subject and related parties to differ for a direct evidence row further leaves self-dealing, common-control-through-the-same-principal, and same-person-multiple-capacity facts without a precise representation.

Required before adoption:

- separate intrinsic party kind/person-or-organization identity from arrangement- or evidence-specific capacities/roles;
- define how one real-world party can hold multiple capacities without unsafe duplication or false merging;
- add exact overlap-actor references or a governed equivalent for officer/director/manager/control-person/common-control overlap;
- define representation of same-party/self-dealing and same-principal-multiple-capacity facts where legally material;
- define governed merge/split evidence for duplicate-party resolution;
- prohibit using `partyType` alone as worker classification, independence, ownership, control, or authority evidence.

Required probe: `ENT-PARTY-ROLE-CAPACITY`.

### ENT-R2 — canonical ID and source-key normalization grammar is incomplete

The contract correctly requires opaque tenant-scoped IDs and exact source-key lineage, but it does not define enough grammar for reproducible implementation. It leaves canonical ID format/minting/immutability validation open and uses raw `(organization_id, source_system, source_object_type, external_object_id, source_revision)` keys without source-system-specific normalization, key rotation, revision-semantics, case/whitespace treatment, or identifier-version rules.

Without those rules, the same external object can fragment into multiple canonical objects because of harmless serialization differences, while distinct objects can collide because of provider key rollover or unversioned normalization. “One active mapping per exact source key scope” does not solve cross-key identity resolution.

Required before adoption:

- define canonical ID format/minting/validation/immutability requirements at least at logical-contract level;
- define source-system-specific normalization rules and normalization-version lineage for external IDs and revisions;
- define provider key-rotation/reuse/retirement handling;
- distinguish exact source-key idempotency from cross-key real-world identity resolution evidence;
- require ambiguous cross-key identity links to remain unresolved/conflicted rather than guessed;
- compose this grammar with the hardened source-envelope contract required by GSE-R1 through GSE-R5 and SSR-R1.

Required probe: `ENT-IDENTITY-SOURCEKEY-GRAMMAR`.

### ENT-R3 — temporal and overlap grammar is not implementation-reproducible

The candidate relies on effective-dated arrangements, engagements, asset facts, enrollments, relationship evidence, artifact validity, and lifecycle states. It permits or conflicts overlaps by layer/scope, but it does not define exact temporal grammar.

Missing items include inclusive/exclusive boundary semantics, null/open-ended effective bounds, equal-boundary behavior, timestamp/date precision, timezone/UTC normalization, overlapping-validity rules, layer/scope identity, and how correction lineage interacts with overlapping effective ranges. “Distinct explicitly labeled layers” is directionally correct but insufficient if layer identity is not a controlled vocabulary with scope grammar.

Required before adoption:

- define exact valid-time interval boundary semantics and null-bound treatment;
- define controlled vocabularies for arrangement/engagement/asset/enrollment/evidence layers and scopes;
- define when overlap is permissible layering, corroboration, correction, or conflict;
- define observation time separately from valid time for all evidence-bearing topology rows;
- compose temporal grammar with the snapshot resolver digest/time grammar required by SSR-R4;
- prohibit implicit newest/most-specific row selection.

Required probe: `ENT-TEMPORAL-OVERLAP-GRAMMAR`.

### ENT-R4 — asserted relationship evidence and derived independence facts are not separated

The topology represents directional evidence edges, chains, tri-state facts, ownership basis points, overlap roles, and decision-independence scopes. It does not distinguish raw asserted evidence from derived/aggregate facts such as total direct-plus-indirect ownership, beneficial ownership, common control, circular-chain consequences, matrix completeness, or required-party-class coverage.

That distinction matters legally and evidently. A derived aggregate must carry derivation policy/version, input evidence lineage, valid/observation time, and reproducibility identity; it must not masquerade as a raw source assertion. Conversely, raw evidence must not silently become an independence conclusion. The current topology supports inputs but not the governed derivation layer or its audit/digest lineage.

Required before adoption:

- separate source-asserted relationship facts from derived/aggregate relationship facts and readiness projections;
- define derivation policy/version, exact input lineage, valid/observation time, and reproducibility digest requirements for derived facts;
- define ownership-chain aggregation, beneficial/mixed ownership treatment, circular-chain handling, conflicting-chain handling, and matrix-completeness projection ownership;
- preserve raw evidence even when derived facts are corrected or restated;
- prohibit raw source rows or derived aggregates from being treated directly as legal independence, related-party permission, or contract-canon readiness;
- compose with Compliance-controlled TP-LP-048/related-party matrix and contract-canon readiness projections.

Required probe: `ENT-RELATIONSHIP-DERIVATION-LINEAGE`.

### ENT-R5 — artifact/review necessity remains vague at key topology boundaries

The candidate requires review artifacts “where semantically required” and exact reviewer/authority/scope/valid-time fields “where applicable.” Those phrases create avoidable ambiguity. Legal/canon acceptance requires an exact artifact-applicability matrix: which facts require raw evidence, which require qualified review artifacts, which require both, which may be internally asserted, and which can never support dependent readiness.

This is especially important for classification review, relationship independence, evidenced absence, negative/zero/empty facts, external party adaptation, party merge/split, source mapping approval, lifecycle transitions, and high-risk observed-1099 review.

Required before adoption:

- publish a versioned artifact/review requirement matrix by fact kind, use, jurisdiction, and risk class;
- remove unbounded “semantically required”/“where applicable” discretion from canonical topology;
- distinguish raw evidence, review artifact, approval decision, gate decision, and readiness projection;
- require exact artifact kind/ID/version/hash/canonical serialization/scope/valid time/reviewer/authority lineage whenever review-dependent states are represented;
- fail closed when applicability itself is unknown.

Required probe: `ENT-ARTIFACT-REQUIREMENT-MATRIX`.

### ENT-R6 — sensitive-evidence access, audit, retention, and privacy lifecycle are not canonical

Party identity, worker engagement, family/proxy/nominee relationships, ownership/control, support/guarantee/dependence, classification review, and independence evidence are sensitive legal/compliance data. The candidate properly requires tenant discipline and future RLS, but it does not define canonical access, purpose, retention, privacy, legal-hold, export, or audit requirements.

Read-only entity topology is still a data-access and evidence-retention design. The open decision list acknowledges final audit-event shapes and snapshot persistence policy, but it does not yet impose Compliance requirements for sensitive evidence access or lifecycle treatment.

Required before adoption:

- define data classification and minimum-necessary access by entity/fact/artifact kind and consumer purpose;
- define actor/service authorization and field-level redaction or suppression requirements for sensitive party-relationship and classification evidence;
- define audit requirements for mapping approval, party merge/split, correction, lifecycle transitions, relationship-evidence access, review use, export, and replay;
- define retention, legal hold, deletion/privacy pressure, archival, backup/restore, and restatement treatment;
- prohibit synthetic/manual/imported evidence from masquerading as live or reviewed evidence;
- compose with SSR-R5/SSR-R6 before any persisted snapshot or resolver implementation.

Required probe: `ENT-EVIDENCE-ACCESS-RETENTION`.

## 4. Required acceptance probes

Before Compliance can upgrade this candidate from canon-aligned baseline to design-canon acceptance, the following probes must exist and pass against the exact revised candidate and any future implementation:

| Probe | Minimum acceptance meaning |
|---|---|
| `ENT-PARTY-ROLE-CAPACITY` | Intrinsic party identity is distinct from capacity/role; multi-capacity parties, overlap actors, self-dealing/common principals, and merge/split lineage are represented without unsafe duplication or inference. |
| `ENT-IDENTITY-SOURCEKEY-GRAMMAR` | Canonical ID discipline, source-key normalization/versioning, provider key rotation/reuse, cross-key identity evidence, and hardened source-envelope composition are exact. |
| `ENT-TEMPORAL-OVERLAP-GRAMMAR` | Valid/observation time, interval boundaries, null bounds, controlled layer/scope vocabulary, correction interaction, and overlap conflict rules are reproducible. |
| `ENT-RELATIONSHIP-DERIVATION-LINEAGE` | Source-asserted relationship facts are distinct from derived aggregates/projections, with derivation version/input lineage/digest and no legal-readiness collapse. |
| `ENT-ARTIFACT-REQUIREMENT-MATRIX` | Exact versioned matrix controls when raw evidence, review artifacts, approvals, gates, and readiness projections are required; vague semantic discretion is absent. |
| `ENT-EVIDENCE-ACCESS-RETENTION` | Sensitive-evidence access, purpose limitation, audit, retention, legal-hold/privacy, export, backup/restore, synthetic provenance, and restatement lifecycle are canonical. |

These probes are design/implementation acceptance controls. They do not authorize implementation during the freeze and do not supersede CTO/architecture reason-code ownership, migration-steward ordering, or batch adjudication.

## 5. Relationship to snapshot-resolver and source-envelope reviews

This entity contract supplies useful conceptual inputs toward SSR-R2 because it distinguishes canonical parties, existing system-of-record rows, source-key lineage, artifact references, gate decisions, and readiness projections. It does **not** close SSR-R2 because the snapshot-resolver v0.1 candidate still types `VersionedFact.subjectRef` and `requesterLineage` as `SourceObjectRef`, lacks actor/requester identity, and lacks versioned controlled vocabularies. A revised resolver must explicitly compose with a revised entity contract rather than merely coexist with it.

This review also does not close GSE-R1 through GSE-R5. Source-key mapping and replay rules remain dependent on hardened source-envelope semantics for artifact identity, canonical/versioned hash grammar, valid-time validation, unitless money, and correction congruence.

Accordingly, the three candidates currently form a mutually dependent design set:

1. source envelope — ingestion/import boundary;
2. canonical entity topology — governed canonical object/relationship identity;
3. snapshot resolver — deterministic read-only projection over those facts.

None can be adopted in isolation as implementation-ready canon while its dependencies remain unresolved.

## 6. Mechanical verification performed

Compliance probe: `probe-g1-entity-contract-canon.py`  
Observed result: **52/52 checks passed, 0 failed**  
Probe output artifact: `g1-entity-contract-probe.txt`  
Probe stderr artifact: `g1-entity-contract-probe-stderr.txt`

Mechanically verified facts include:

- exact candidate-tip SHA `9ffd968868fa30f5e53b64409ef507e34e8fefce`;
- candidate retrievable at that SHA;
- candidate line count 337;
- canonical LF SHA-256 `5ea0eac41cf45bb9ef5b63fdaf9cc5412549e2bab97bd3e2259b3771196edd43`;
- canonical LF byte length 24,832;
- candidate absent from integration `HEAD`;
- required positive canon tokens present;
- prohibited readiness/inference/confidential-content tokens absent;
- structural evidence for ENT-R1 through ENT-R6 present in the candidate text;
- Compliance evidence commits did not alter frozen/product or controlled legal-package surfaces.

The digest above uses canonical LF/git-blob bytes, not incidental Windows CRLF working-copy bytes. Mechanical agreement is evidence integrity only, not approval.

## 7. Canon scan/currentness posture

Canon through reviewed integration head `534d573c2e1a72e4a9df04c0dad3e40902547cf3` was scanned. Newer visible artifacts included validation batch composition/manifest work, scanner v18 failure/review packaging, fleet health snapshots, freeze-machinery reviews, critical-path updates, applicability/materiality artifacts, batch checkpoints, and the software-factory canonical-entity notice. None superseded the compliance two-track mission or authorized product/legal regeneration.

The controlling freeze posture remains in effect. Product-engineer's C-1/C-2/C-2A/H-0 canon-compliance repair has not landed in the controlled implementation surface, so legal redline/document regeneration remains prohibited.

## 8. Compliance conclusion

The canonical entity candidate is directionally strong and substantially canon-aligned. It correctly preserves tenant-scoped opaque identity, existing systems of record, forward-only correction, first-class unknowns, artifact exactness, artifact non-interchangeability, independent worker/asset/program dimensions, source-key replay, activation-gate separation, compliance-controlled readiness, and high-risk observed-1099 blocking.

Nevertheless, Compliance must hold design adoption until ENT-R1 through ENT-R6 are closed or explicitly carried into a revised candidate with implementation-grade precision. The decisive gaps are canonical party-versus-capacity modeling, overlap-actor identity, source-key normalization, temporal/overlap reproducibility, derived-relationship lineage, artifact/review applicability, and sensitive-evidence access/retention.

This review authorizes no implementation, landing, migration, schema DDL, resolver construction, activation, payroll, settlement, contract generation, signing, legal-document regeneration, or production use. It is evidence-only legal/canon review.
