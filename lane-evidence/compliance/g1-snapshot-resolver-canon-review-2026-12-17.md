# Compliance canon review — G1 dimension snapshot resolver contract candidate

Date: 2026-12-17 UTC  
Lane: compliance — legal/canon steward, evidence-only  
Reviewed integration canon through: `9f6cdfdce1edf2d574beaa552398860fa6721873`  
Candidate reviewed: `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` at exact off-integration candidate-tip SHA `f10e656abf8d05eea9f448a560e5f0ad4b335e88`  
Candidate SHA-256 (canonical LF/git-blob bytes): `7801de8f38351d63447a2832ca04e4c477cbf7349edbedac46b7a05bbf3dda77`  
Candidate size/shape: 358 lines; 24,286 canonical LF bytes  
Lane-evidence notice reviewed: `lane-evidence/software-factory/g1-snapshot-resolver-contract-2026-12-17.md`  
Verdict: **canon-aligned design baseline, but Compliance design adoption HOLD pending SSR-R1 through SSR-R6**

## 1. Scope and posture

This is an evidence-only Compliance review of software-factory's additive G1 snapshot-resolver contract candidate. It is not product implementation, not schema/migration approval, not resolver implementation approval, not batch/freeze adjudication, not CTO/architecture disposition, not legal advice, and not authorization to land the candidate on integration.

No product code, schema, migration, test, script, generated legal document, authoritative legal source, database state, fixture oracle, or production write-back path was changed by Compliance. The candidate remains absent from integration `HEAD` and is reviewed only at the exact off-integration SHA above.

The review composes with, and does not supersede:

- `hybrid-operating-model-canon-review-2026-12-17.md` — original HDC-R1 through HDC-R4 residuals;
- `g1-dom00-oracle-hardening-canon-review-2026-12-17.md` — Compliance design-canon PASS for the exact v0.3 hybrid-domain hardening candidate as a response to HDC-R1 through HDC-R4;
- `g1-source-envelope-canon-review-2026-12-17.md` — GSE-R1 through GSE-R5 residuals for the source-envelope contract v0.1 candidate;
- `v5-oracle-manifest-wiring-canon-review-2026-12-17.md` — oracle-manifest wiring canon-fit review;
- `contract-generation-remediation-spec-2026-12-16.md` — controlling C-1/C-2/C-2A/H-0 remediation canon.

## 2. Positive canon alignment

The candidate is materially stronger than a first-pass resolver sketch. Compliance specifically credits the following design controls:

1. **Read-only derivation.** Resolution is explicitly a deterministic projection and must not mutate arrangements, artifacts, gates, payroll, settlement, contracts, or source rows.
2. **No silent inference.** Operating model, worker relationship, classification review, compensation method/channel, asset control, payer, jurisdiction, party independence, authority, and time remain independent dimensions.
3. **Unknown remains explicit.** Missing facts are unresolved/materially incomplete rather than false, zero, independent, approved, or ready.
4. **Conflict is visible.** Competing authoritative facts and competing correction lineages produce conflict rather than last-write-wins.
5. **Three-dimensional time.** Valid time, observation/ingestion time, and source event time are separate, and replay is pinned to the original observation cutoff.
6. **Correction lineage.** Corrections supersede only exact prior facts/revisions and cannot rewrite historical snapshots.
7. **Artifact exactness.** Artifact kind, ID, version, lowercase SHA-256 hash, canonical serialization, scope, valid time, and supersession lineage are treated as exact identity conditions.
8. **No legal-readiness collapse.** `domain_complete` is expressly not classification approval, contract readiness, signing readiness, payroll readiness, settlement-posting readiness, or external activation.
9. **Gate consumption without execution.** Gate decisions are projected from owning control planes and wrong-tenant/wrong-jurisdiction/stale/wrong-scope/missing-lineage/hash-mismatched decisions fail closed.
10. **Contract-canon readiness separation.** The resolver may consume only the compliance-controlled `ContractCanonReadiness` projection and may not independently derive package applicability, signed elections, artifact sufficiency, material blanks, financing elections, TP-LP-048 matrix completeness, related-party permission, signing blockers, or counsel/business approval.
11. **Party-independence canon.** Tri-state-plus-NA facts, evidenced absence, direct/indirect ownership, common control, family/proxy/nominee, support/guarantee/dependence, overlap roles, and independence dimensions are independently visible.
12. **High-risk observed-1099 posture.** Company-truck observed-1099 activation remains blocked pending qualified review.
13. **Replay and digest posture.** Snapshot digests include policy version, subject/time scope, fact revisions/payload hashes, artifact identity, gate lineage, resolved values, completeness, and reason codes.
14. **Freeze/evidence hygiene.** The candidate authorizes no implementation, copying of confidential oracle material, live connector activation, migration, or production write-back.

These are substantial canon-alignment controls. The HOLD below is therefore not a rejection of the design direction; it is a blocking review of identity, dependency, evidence, reproducibility, access, and persistence gaps that must be closed before adoption as the G1 resolver contract.

## 3. Blocking hardening residuals

### SSR-R1 — source-envelope dependency is not yet composable

The snapshot resolver is expressly related to `HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` v0.1 and consumes `SourceObjectRef` throughout. Compliance has already found v0.1 incomplete under GSE-R1 through GSE-R5: review-artifact identity, canonical/versioned hash grammar, stale/out-of-scope valid-time validation, unitless-money validation, and correction congruence remain unresolved there.

Because snapshot resolution depends on imported source-object lineage, fact projection, correction lineage, artifact references, valid time, and source authority, the resolver cannot be adopted as canonical while its source-envelope dependency remains unremediated. A resolver built on the current v0.1 envelope would inherit precisely the ambiguity the resolver is intended to eliminate.

Required before adoption:

- pin the resolver to an exact hardened source-envelope contract version and reviewed candidate SHA;
- compose the resolver's correction/supersession model with the source envelope's payload-specific correction keys and envelope `correctionOf` lineage;
- define how source-object acceptance, quarantine, conflict, stale/out-of-scope valid time, artifact mismatch, and unitless-money failures become resolver facts, blocked states, or absent evidence;
- prohibit resolver consumption of raw or convenience-projected rows that bypass the hardened source envelope.

Required probe: `SNAP-SOURCE-ENVELOPE-COMPOSE`.

### SSR-R2 — canonical fact, subject, actor, and vocabulary identity grammar is missing

The candidate uses `SourceObjectRef` for both `VersionedFact.subjectRef` and `requesterLineage`. That conflates three different identity classes:

1. the canonical subject/anchor about which a fact is asserted;
2. the source-object lineage from which the fact was projected;
3. the actor/service/consumer making the resolution request.

A source object is evidence/lineage, not the canonical subject of a governed fact. A requester is a principal/service/consumer identity, not a source object. This category error would make audit, authorization, digest reproducibility, and correction congruence ambiguous.

The contract also leaves `factKind`, `dimension`, and `requiredDimensions` as raw strings and does not define a versioned controlled vocabulary or fact-identity tuple. Without that grammar, two implementations can disagree about whether facts are duplicates, corrections, competing assertions, or distinct dimensions.

Required before adoption:

- introduce distinct canonical types such as `CanonicalSubjectRef`, `ActorRef`, and `SourceObjectRef`;
- type fact subjects by canonical anchor identity while preserving source lineage separately;
- replace or supplement `requesterLineage` with exact actor/service identity, authority, purpose, and audit lineage;
- define a versioned fact-identity grammar, including tenant, fact kind, canonical subject, dimension/assertion key, scope, valid interval semantics, and revision/correction lineage;
- define versioned controlled vocabularies for dimensions, fact kinds, subject kinds, resolution purposes, and reason codes;
- make digest inputs depend on those canonical identities rather than display names, external IDs, or convenience labels.

Required probe: `SNAP-FACT-ACTOR-IDENTITY`.

### SSR-R3 — `not_applicable` can become a completeness bypass

The candidate permits a dimension to be `not_applicable`, and `domain_complete` may include dimensions validly marked `not_applicable`. It does not define what makes an NA determination valid, who may make it, what evidence is required, how scope/valid time/jurisdiction constrain it, or how it is distinguished from missing evidence.

This is a material legal/canon gap. NA can otherwise be used to bypass worker-relationship, party-independence, payer, jurisdiction, authority, asset, or program-terms completeness exactly where Compliance requires explicit unknowns or blocked readiness.

Required before adoption:

- `not_applicable` must be a governed fact/decision with actor/authority, scope, valid time, reason code, evidence/artifact lineage where required, and supersession lineage;
- fact-kind contracts must state whether NA is permitted at all;
- NA must never be inferred from omission, convenience defaults, zero amounts, absent rows, inapplicable-looking labels, or consumer purpose;
- NA evidence must be included in the snapshot digest and replay verification;
- dependent legal/payroll/settlement/activation readiness must treat unsupported NA as unknown or blocked, never complete.

Required probe: `SNAP-NA-EVIDENCE-GATE`.

### SSR-R4 — digest and time grammar are not implementation-reproducible

The candidate correctly requires three-dimensional time and a reproducibility digest, but it does not yet specify enough canonical grammar for independently implemented resolvers to produce the same result.

Open details include:

- whether valid intervals are inclusive-start/exclusive-end or some other exact boundary rule;
- how equal `validFrom`/`validThrough`, open-ended intervals, null bounds, and overlapping intervals are normalized;
- timestamp precision, UTC normalization, calendar/timezone treatment, and ordering behavior;
- central registration of each fact kind's null-bound semantics;
- exact digest input schema, field ordering, null omission/inclusion, array ordering, number representation, Unicode normalization, timestamp canonicalization, and canonical serialization algorithm;
- digest/test-vector requirements that would detect implementation divergence.

The digest is evidence infrastructure. “Same canonical serialization discipline” is directionally correct but not sufficient unless the exact canonicalization profile and versioned digest-input schema are pinned.

Required before adoption:

- define exact interval-boundary semantics and null-bound registry rules;
- require canonical timestamp representation and precision rules;
- pin an exact canonical serialization profile/version for digest input;
- define ordering, null, number, Unicode, and embedded artifact-reference treatment;
- publish non-confidential synthetic test vectors for digest reproducibility;
- require digest-input schema versioning independent of resolver policy versioning where appropriate.

Required probe: `SNAP-DIGEST-TIME-GRAMMAR`.

### SSR-R5 — provenance, access control, purpose limitation, and read-audit requirements are absent

The candidate requires synthetic/mock facts to be visibly synthetic in validation, but `VersionedFact` and the snapshot result do not carry a typed provenance class. Source lineage alone does not make live, synthetic, mock, imported, shadow, replayed, or manually entered evidence machine-distinguishable. This is especially important because the same resolver is intended for financial truth, portfolio analytics, control/risk, value ledger, decision/AI, internal analysis, and audit explanation.

The candidate also does not define who may resolve which sensitive dimensions for which purpose. Party relationship/control/independence evidence can include family, dependence, support, guarantee, ownership, control, and other sensitive or confidential facts. Read-only resolution is still a data-access path. “Read-only” does not eliminate confidentiality, minimum-necessary, purpose-limitation, or audit obligations.

Required before adoption:

- add typed provenance/classification fields to governed facts, evidence references, snapshots, and digest inputs;
- prohibit synthetic/mock/shadow facts from masquerading as live evidence in every consumer surface;
- define actor authentication/authorization, tenant/role/scope entitlement, purpose enforcement, minimum-necessary projection, redaction/field-level access, and cross-purpose reuse restrictions;
- define read/replay audit-event requirements, including actor, purpose, subject class, snapshot digest, policy version, and sensitive-dimension access;
- define handling for confidential legal/compliance artifacts and restricted party-relationship evidence;
- make Decision/AI consumption explicitly non-authoritative and prohibited from automated legal/employment/payroll/settlement/activation decisions.

Required probe: `SNAP-PROVENANCE-ACCESS-AUDIT`.

### SSR-R6 — persistence, retention, restatement, and privacy lifecycle are unresolved

The candidate leaves open whether snapshots are computed on demand, persisted as immutable projections, or both. That is an appropriate open implementation question, but Compliance cannot accept a canonical resolver contract that leaves the legal/evidence lifecycle of persisted snapshots unstated.

Persisted snapshots may become evidence of worker classification posture, related-party independence, payer/jurisdiction, contract-canon readiness, source lineage, and activation decisions. They may contain sensitive commercial, employment, family/control, and legal-analysis facts. Immutable evidence retention, correction/restatement linkage, legal hold, privacy deletion pressure, backup/restore consistency, and consumer access all interact.

Required before adoption if persistence is proposed:

- define immutable projection identity and storage/versioning semantics;
- define retention, legal-hold, deletion/privacy, archival, and backup/restore treatment by snapshot class and jurisdiction;
- define restatement/correction linkage without overwriting original snapshots;
- define access/export audit and evidence-chain handling;
- prohibit use of stale persisted snapshots outside their declared valid/observation time and policy version;
- require re-resolution or explicit restatement when artifact bytes, fact lineage, policy version, source envelope canon, or gate lineage changes.

If snapshots remain purely computed on demand, the contract must still state how replay evidence is retained and who may access it. Required probe: `SNAP-PERSISTENCE-RETENTION`.

## 4. Required acceptance probes

Before Compliance can upgrade this candidate from canon-aligned baseline to design-canon acceptance, the following probes must exist and pass against the exact revised candidate and any future implementation:

| Probe | Minimum acceptance meaning |
|---|---|
| `SNAP-SOURCE-ENVELOPE-COMPOSE` | Resolver is pinned to a hardened exact source-envelope version/SHA; correction, quarantine, artifact, valid-time, stale-scope, and unit-validation behavior compose without ambiguity. |
| `SNAP-FACT-ACTOR-IDENTITY` | Canonical subjects, source lineage, actors/requesters, fact identity, controlled vocabularies, and digest identity are distinct and versioned. |
| `SNAP-NA-EVIDENCE-GATE` | `not_applicable` is a scoped/authorized/evidenced governed fact where permitted; unsupported NA cannot produce `domain_complete` or downstream readiness. |
| `SNAP-DIGEST-TIME-GRAMMAR` | Interval boundaries, null semantics, timestamp normalization, canonical serialization, digest input schema, and synthetic test vectors are exact and reproducible. |
| `SNAP-PROVENANCE-ACCESS-AUDIT` | Synthetic/live provenance is machine-visible; actor/purpose/tenant/scope authorization, minimum-necessary projection, sensitive-data handling, and read/replay audit are required. |
| `SNAP-PERSISTENCE-RETENTION` | Persisted or replayed snapshots have immutable identity, retention/legal-hold/privacy treatment, restatement lineage, backup/restore consistency, and stale-use prohibitions. |

These probes are design/implementation acceptance controls. They do not authorize implementation during the freeze and do not supersede CTO/architecture reason-code ownership, migration-steward ordering, or batch adjudication.

## 5. Relationship to existing Compliance reviews

This review does not reopen or weaken the v0.3 hybrid-domain design-canon PASS. The v0.3 domain contract remains the controlling domain-shape candidate for HDC-R1 through HDC-R4 response purposes. The snapshot resolver is an additive companion that must independently satisfy adoption canon.

This review also does not alter the G1 source-envelope HOLD. SSR-R1 is explicitly dependent on closure or supersession of GSE-R1 through GSE-R5. If software-factory revises the source envelope to v0.2, the resolver should be rebased or amended against that exact revised artifact and reviewed again for composition.

The oracle-manifest wiring review is orthogonal but consistent: both reviews require exact immutable/versioned evidence identity and fail-closed use. Neither review certifies product behavior, domain correctness, legal readiness, or production activation.

## 6. Mechanical verification performed

Compliance probe: `probe-g1-snapshot-resolver-canon.py`  
Observed result: **57/57 checks passed, 0 failed**  
Probe output artifact: `g1-snapshot-resolver-probe.txt`  
Probe stderr artifact: `g1-snapshot-resolver-probe-stderr.txt`

Mechanically verified facts include:

- exact candidate-tip SHA `f10e656abf8d05eea9f448a560e5f0ad4b335e88`;
- candidate retrievable at that SHA;
- candidate line count 358;
- canonical LF SHA-256 `7801de8f38351d63447a2832ca04e4c477cbf7349edbedac46b7a05bbf3dda77`;
- canonical LF byte length 24,286;
- candidate absent from integration `HEAD`;
- required positive canon tokens present;
- prohibited readiness/inference/confidential-content tokens absent;
- structural evidence for SSR-R1 through SSR-R6 present in the candidate text;
- Compliance's local evidence commits did not alter frozen/product or controlled legal-package surfaces.

The digest above uses canonical LF/git-blob bytes, not incidental Windows CRLF working-copy bytes. Mechanical agreement is evidence integrity only, not approval.

## 7. Canon scan/currentness posture

Canon through reviewed integration head `9f6cdfdce1edf2d574beaa552398860fa6721873` was scanned. Newer visible artifacts included scanner v18 review packaging, batch-queue refreshes, reviewer-claim mechanism canon, validation batch composition input, migration-review claim activity, lane heartbeats, and the software-factory snapshot-resolver notice. None superseded the compliance two-track mission or authorized product/legal regeneration.

The controlling freeze posture remains in effect. Product-engineer's C-1/C-2/C-2A/H-0 canon-compliance repair has not landed in the controlled implementation surface, so legal redline/document regeneration remains prohibited.

## 8. Compliance conclusion

The snapshot resolver candidate is directionally strong and substantially canon-aligned. It correctly preserves independent dimensions, explicit unknowns, correction lineage, artifact exactness, compliance-controlled contract-canon readiness, owning-control-plane gate authority, tenant isolation, high-risk observed-1099 blocking, and replay visibility.

Nevertheless, Compliance must hold design adoption until SSR-R1 through SSR-R6 are closed or explicitly carried into a revised candidate with implementation-grade precision. The decisive gaps are not the resolver's high-level semantics; they are canonical identity grammar, source-envelope composition, NA evidence control, digest/time reproducibility, provenance/access/audit treatment, and persistence/retention lifecycle.

This review authorizes no implementation, landing, migration, resolver construction, activation, payroll, settlement, contract generation, signing, legal-document regeneration, or production use. It is evidence-only legal/canon review.
