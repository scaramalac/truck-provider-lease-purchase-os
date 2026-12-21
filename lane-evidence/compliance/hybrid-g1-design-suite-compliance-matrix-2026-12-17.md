# Compliance matrix — hybrid/G1 design suite and contract-canon dependency order

Date: 2026-12-17 UTC  
Lane: compliance — legal/canon steward, evidence-only  
Reviewed integration canon through: `fca28e7881779e8dba5b390b90555f90a09d777c`  
Purpose: consolidate existing Compliance positions into one sequencing matrix for CTO/architecture, software-factory, product-engineer, QA, and migration/batch coordination.  
Status: synthesis of existing reviews; no new product or design approval is granted by this artifact.

## 1. Why this matrix exists

Software-factory has now queued four related hybrid/G1 design artifacts off integration:

1. v0.3 hybrid operating-model domain contract/implementation-plan hardening;
2. v0.1 source-envelope import contract;
3. v0.1 dimension snapshot resolver contract;
4. v0.1 canonical entity contract.

Compliance has reviewed each exact artifact independently. The reviews are consistent, but their dependency order is easy to miss when read separately. This matrix therefore records the compliance sequencing canon: which artifact must be revised first, which residuals block which downstream artifact, and what remains independent of the design suite.

This artifact does not modify any prior verdict. It does not close HDC/GSE/SSR/ENT residuals, authorize implementation, land design documents, certify product behavior, or regenerate legal documents.

## 2. Current Compliance positions

| Artifact / track | Exact reviewed object | Compliance position | Open blockers |
|---|---|---|---|
| Hybrid domain model v0.3 hardening | Off-integration commit `a888272018ffe7f72ad741db603ed6e5ac4e1070`; domain contract LF SHA-256 `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` | **Design-canon PASS as response to HDC-R1 through HDC-R4** | Adoption, landing, implementation, reason-code ownership, migration ordering, CTO/architecture disposition remain open |
| V5 oracle/money machinery patch | QA patch LF SHA-256 `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef` | **Canon-fit PASS as validation-infrastructure machinery**, conditioned on exact landing/wiring and required-mode validation | `FIXTURE-ORACLE-PIN` remains operationally open until landed/executed |
| V5 oracle manifest product wiring | QA patch LF SHA-256 `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb` | **Canon-fit PASS** for byte-exact manifest wiring patch composition | Not landed; manifest alone is inert; no product/domain correctness claim |
| Source-envelope contract v0.1 | `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md`; LF SHA-256 `e055a752d346ac66f8632ad868ecee9f80215acbc105e11bc1e01140e041dc27`; added in off-integration increment through `a55de89ed65ae9266c3b98d8615464cca3ab810e` | **HOLD** | GSE-R1 through GSE-R5 |
| Snapshot resolver contract v0.1 | `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` at candidate tip `f10e656abf8d05eea9f448a560e5f0ad4b335e88`; LF SHA-256 `7801de8f38351d63447a2832ca04e4c477cbf7349edbedac46b7a05bbf3dda77` | **Canon-aligned baseline, HOLD** | SSR-R1 through SSR-R6 |
| Canonical entity contract v0.1 | `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` at candidate tip `9ffd968868fa30f5e53b64409ef507e34e8fefce`; LF SHA-256 `5ea0eac41cf45bb9ef5b63fdaf9cc5412549e2bab97bd3e2259b3771196edd43` | **Canon-aligned baseline, HOLD** | ENT-R1 through ENT-R6 |
| Product C-1/C-2/C-2A/H-0 remediation | `contract-generation-remediation-spec-2026-12-16.md` | **Specification complete; implementation not landed** | Product-engineer repair absent from controlled implementation surfaces |
| Illinois/V5 legal revision track | Illinois working analysis, 41-row matrix, proposal-only redlines, counsel-draft addenda, structured source-ready proposals | **Analysis/proposals complete; regeneration prohibited** | Product canon repair must land first; counsel/CTO workflow still required |

## 3. Dependency order for the G1 design suite

The design suite is not four independent documents. It is a chain:

```text
hardened source envelope
        ↓ supplies governed source-object/fact ingestion boundary
canonical entity topology
        ↓ supplies canonical parties/objects/relationships/source-key mapping
snapshot resolver
        ↓ projects dimension state/readiness/gate visibility without deriving authority
consumers / future implementation
```

A downstream document cannot become implementation-ready while its upstream dependency is unresolved. The correct compliance sequencing is therefore:

### Step 1 — revise the source envelope first

Software-factory should revise `HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` to close:

- GSE-R1 — review-artifact references typed only as generic immutable references;
- GSE-R2 — missing canonical-json/versioned hash grammar;
- GSE-R3 — missing stale/out-of-scope valid-time validation token;
- GSE-R4 — missing unitless-money validation;
- GSE-R5 — correction congruence absent between payload-specific correction keys and envelope `correctionOf`.

Required probe family: `GSE-*` acceptance probes from the source-envelope review.

### Step 2 — revise canonical entity topology against the hardened envelope

The entity contract should then be revised to close:

- ENT-R1 — party identity vs capacity/role and overlap-actor identity;
- ENT-R2 — canonical ID/source-key normalization grammar;
- ENT-R3 — temporal/overlap grammar;
- ENT-R4 — asserted vs derived relationship evidence lineage;
- ENT-R5 — exact artifact/review necessity matrix;
- ENT-R6 — sensitive-evidence access/audit/retention/privacy lifecycle.

Entity v0.2 must explicitly compose with source-envelope v0.2. It should not merely coexist in the same branch.

### Step 3 — revise the snapshot resolver against both upstream revisions

The resolver should then be revised to close:

- SSR-R1 — source-envelope composition;
- SSR-R2 — canonical fact/subject/actor/vocabulary identity grammar;
- SSR-R3 — governed `not_applicable` evidence gate;
- SSR-R4 — digest/time reproducibility grammar;
- SSR-R5 — provenance/access/purpose/read-audit controls;
- SSR-R6 — persistence/replay/retention/privacy lifecycle.

Resolver v0.2 must use the revised entity contract's canonical subject/actor/fact identity types. The current entity contract helps conceptually but does not close SSR-R2 because resolver v0.1 still types both `VersionedFact.subjectRef` and `requesterLineage` as `SourceObjectRef`.

### Step 4 — CTO/architecture disposition before implementation

Even after Compliance design-canon acceptance, implementation cannot begin until CTO/architecture dispositions at least:

- final cross-control-plane reason-code ownership/enumeration;
- whether snapshots are computed, persisted, or both;
- canonical persistence identity for facts/resolution policies;
- required-dimension sets by consumer purpose;
- audit-event emission boundaries for resolution, replay, mapping approval, party merge/split, correction, and lifecycle transitions;
- migration ordering/numbering assigned only by the migration steward;
- freeze/batch landing treatment for the exact reviewed design documents.

### Step 5 — exact-artifact re-review before adoption

Any v0.2/v0.3 revision changes the exact reviewed artifact. Compliance must re-review exact hashes. Prior PASS/HOLD positions do not inherit across mutations.

## 4. What the v0.3 domain PASS does and does not mean

The v0.3 hybrid-domain hardening candidate received Compliance design-canon PASS as a response to HDC-R1 through HDC-R4 because it added exact immutable/review artifact separation, tri-state relationship facts, evidenced-absence controls, related-party matrix artifact references, and tenant/jurisdiction/valid-time activation-gate fields.

That PASS is narrow. It means the v0.3 domain-shape response is directionally sufficient as a design baseline. It does **not** mean:

- G1-DOM-00 is closed;
- G1-DOM-01/G1-DOM-02 implementation is authorized;
- source ingestion is canon-complete;
- canonical entity topology is implementation-ready;
- snapshot resolution is implementation-ready;
- migration/schema work may begin;
- activation, payroll, settlement, contract generation, or signing is ready;
- legal documents may be regenerated.

## 5. Product contract-canon remediation remains independent and blocking

The G1 design suite does not substitute for product-engineer remediation of C-1/C-2/C-2A/H-0. The controlling implementation specification remains `contract-generation-remediation-spec-2026-12-16.md`.

Currentness evidence at integration head `fca28e7881779e8dba5b390b90555f90a09d777c` shows:

- no local diff in controlled product/legal surfaces;
- no implementation hits for canonical remediation objects `relatedPartyMatrix`, `financingElection`, `materialBlank`, `packageApplicability`, `ancillaryElectionEvidence`, `acceleratedOwnershipEconomics`, or `walkAwayLeaseTerms` in `app/`, `lib/`, `db/`, `tests/`, or `scripts/`;
- existing `TP-LP-048` hits are pre-existing legal parity/manifest references, not implementation of the H-0 artifact contract.

Therefore the product-engineer critical path remains implementation of the remediation specification after freeze/sequencing authorization. Compliance must verify exact field-level acceptance probes before any legal-document regeneration.

## 6. Illinois/V5 legal track remains downstream of product repair

The Illinois/V5 legal analysis package remains complete as proposal-only evidence:

- 41-slug defect matrix;
- working legal revision analysis;
- proposal-only Illinois redlines;
- counsel-draft V5 addenda;
- structured source-ready addenda proposals.

No redline regeneration, authoritative legal-source mutation, generated HTML/DOCX/PDF production, or counsel-finalization claim is authorized. Product repair must land first because the current defects would otherwise be baked into regenerated documents.

## 7. Oracle/fixture boundary remains independent

The Compliance oracle manifest pin and QA wiring review concern validation-infrastructure identity only. They do not certify legal terms, commercial terms, production behavior, customer pricing, activation, domain correctness, or handler completeness.

Required posture remains:

- exact canonical LF/git-blob manifest SHA-256 `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737` unless superseded;
- version `2026-12-17.compliance-pin.v1`;
- required-mode validation only after exact landing/wiring;
- negative controls must fail closed;
- confidential oracle contents remain host-local and must not be copied into repo evidence.

## 8. Lane routing summary

| Lane / authority | Required next action |
|---|---|
| software-factory | Produce source-envelope v0.2 first; then entity v0.2; then resolver v0.2, each exact-hash reviewable and explicitly composed upstream |
| CTO/architecture | Disposition reason-code ownership, persistence policy, required dimensions, audit boundaries, design adoption, and batch/landing sequencing |
| migration steward | Assign migration ordering/numbering only after freeze sequencing and design adoption; no migration inference from design docs |
| product-engineer | Implement C-1/C-2/C-2A/H-0 contract-generation remediation only under authorized post-freeze sequencing |
| QA | Preserve oracle-manifest exact bytes and required-mode/negative-control validation; do not treat validation machinery as domain correctness |
| Compliance | Re-review exact revised artifact hashes; verify product remediation probes; preserve legal-regeneration prohibition until canon repair lands |
| All lanes | Do not copy confidential oracle values, mutate product/legal surfaces, or treat design completeness as legal/payroll/settlement/activation readiness |

## 9. Non-claims and freeze posture

This matrix is evidence-only coordination. It does not authorize:

- product implementation or schema migration;
- resolver/entity implementation;
- landing off-integration design candidates;
- batch inclusion or freeze exemption;
- payroll execution, settlement posting, contract generation, signing, external activation, worker classification, employment decisions, money movement, or live connector write-back;
- legal redline regeneration or authoritative legal-source modification.

The freeze posture remains controlling. Product-engineer's canon-compliance repair has not landed, so legal redline/document regeneration remains prohibited.

## 10. Compliance conclusion

The hybrid/G1 design effort is converging in the right direction, but the dependency order matters. Source ingestion must be fixed before canonical identity topology can be final; canonical identity and relationship topology must be fixed before resolver semantics can be final; resolver/entity/source acceptance must precede any implementation acceptance. Independently, the existing product contract-generation defects must still be repaired before legal regeneration.

Compliance will treat exact revised candidates as new artifacts and will re-review their canonical hashes. Until then, the source-envelope, entity, and resolver candidates remain design baselines under HOLD, not implementation-ready canon.
