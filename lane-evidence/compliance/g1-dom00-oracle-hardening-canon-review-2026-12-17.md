# Compliance canon review — G1-DOM-00/v0.3 hardening and V5 oracle/money hardening

Date: 2026-12-17
Lane: compliance / legal-canon steward
Reviewed integration head: `ea74ed56710fc738efc3c25a7426c741d7aec591`
Reviewed off-integration design candidate: `a888272018ffe7f72ad741db603ed6e5ac4e1070` on `devin/g1-domain-contract-v02-hardening`
Review posture: independent evidence-only review. No product code, schema, migration, legal source, generated legal document, fixture implementation, or database state was modified.

## 1. Verdict

Three distinct canon questions were reviewed:

1. **Original software-factory `G1-DOM-00` packet:** directionally careful and correctly non-authorizing, but historically incomplete because it was prepared against canon head `7bf995b5c64c90262a15ff217f1cd4764e4293a0`, immediately before Compliance's hybrid-domain review landed. It therefore omitted HDC-R1 through HDC-R4.
2. **Software-factory v0.3 hybrid-domain hardening candidate:** **Compliance design-canon PASS as a response to HDC-R1 through HDC-R4**, subject to the implementation-precision conditions in section 4. The candidate is substantively responsive at design-vocabulary level: it adds party relationship/control evidence, exact review-artifact binding, legal-readiness separation, and independent activation gates. This does not close `G1-DOM-00`, authorize implementation, or make the candidate effective on integration. CTO/architect disposition and hard-freeze/batch landing posture remain required.
3. **QA V5 oracle/money hardening patch:** **Compliance canon-fit PASS for the exact patch as validation-infrastructure machinery**, subject to the landing/execution conditions below. The patch is float-free in the money parse path, uses tagged exact integer cents, fails closed on unitless money, and implements the oracle-pinning schema required by GFI-R1/GFI-R2. This is not authorization to bypass freeze procedure, not domain-handler completion, and not contract-generation canon closure.

Compliance also supplies a scoped initial oracle-identity manifest: `v5-oracle-manifest-compliance-pin-2026-12-17.json`. Its approval is limited to synthetic-validation oracle identity. It is not approval of commercial terms, legal terms, production behavior, customer pricing, deployment, activation, or domain correctness.

## 2. Mechanical evidence

Primary probe: `probe-g1-oracle-hardening-canon.py`
Observed result: **132/132 checks passed, 0 failed**, exit `0` (`g1-oracle-hardening-canon-probe.txt`).

The probe verified, without emitting confidential oracle values:

- QA patch canonical git-blob/LF SHA-256 `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef` and 564-line size match the QA/Gino evidence;
- patch targets are exactly `scripts/validate-v5-reference-fixtures.ts`, `tests/helpers/v5-golden-fixtures.ts`, and `tests/unit/v5-golden-fixture-harness.test.ts`;
- no `app/`, `lib/`, `db/`, or `legal-package/` surface is touched by the QA patch;
- required manifest-version, digest, byte-length, coverage, approval-metadata, exact-money, and unitless-money fail-closed controls are present;
- all 20 current oracle money keys are covered by the patch money-key list;
- the 9 current count/status/boolean/list keys are not misclassified as money;
- `cumulative` remains non-money, correctly preserving its recipe/entitlement semantics rather than treating it as USD;
- the only extra patch money keys are explicit future/legacy USD names `annual_usd` and `monthly_usd`;
- no long confidential oracle markdown lines or fixture descriptions are copied into the QA patch;
- the Compliance manifest exactly matches the two host-local oracle files by file name, SHA-256, and byte length;
- the original G1-DOM-00 packet does not mention or disposition HDC-R1/HDC-R2/HDC-R3/HDC-R4;
- the v0.3 candidate branch touches only the two hybrid design docs plus the software-factory lane-evidence addenda;
- the v0.3 candidate contains the required party-relationship, immutable/review-artifact, contract-canon-readiness, activation-gate, fail-closed, and acceptance-probe vocabulary;
- the v0.3 candidate separates `ImmutableArtifactRef` from `ReviewArtifactRef`, uses lowercase SHA-256/canonical-serialization artifact identity, makes relationship facts tri-state (`true`/`false`/`unknown`/`not_applicable`), requires evidence source/date/document support for explicit negative facts, and carries tenant/jurisdiction/valid-time plus required-evidence codes on gate decisions;
- the v0.3 candidate copies no long confidential oracle markdown lines or fixture descriptions;
- integration hybrid docs remain unchanged because v0.3 is correctly off-integration;
- controlled contract-generation, legal-package, hybrid-docs, and fixture-harness scopes remain unchanged at the reviewed integration head.

Currentness evidence: `g1-oracle-hardening-currentness-2026-12-17.txt`.

## 3. G1-DOM-00 timing and supersession assessment

### 3.1 Correct posture already present in the original packet

The original packet correctly states that it is evidence-only, is not self-approval, authorizes no implementation, and leaves all product implementation blocked pending CTO/architect/migration-steward disposition. It also correctly recognizes that `G1-DOM-07` legal/workflow bridging remains hard-blocked until product-engineer's C-1/C-2/C-2A/H-0 remediation lands and Compliance verifies it.

Compliance confirms that sequencing. CTO may choose implementation order, but no sequencing decision may weaken the acceptance requirement that the C-1/C-2/C-2A/H-0 probes pass before hybrid-aware TP-LP applicability, signing readiness, or production contract generation is claimed.

### 3.2 Original timing gap

The original packet says its canon inputs were reviewed through `7bf995b5c64c90262a15ff217f1cd4764e4293a0`. Compliance's hybrid-domain review landed at `54b8dd9968bc2e07b9aec9d382a095e4b3a3b545`, approximately one minute before the original packet publication commit. Mechanical inspection confirms the original packet does not mention HDC-R1, HDC-R2, HDC-R3, or HDC-R4.

That was a fast-train publication race, not evidence of bad faith. It was nevertheless material because a `G1-DOM-00` disposition that omitted the Compliance residuals would have been incomplete.

### 3.3 v0.3 hardening candidate supersedes the gap in design vocabulary

Software-factory first published `g1-domain-contract-v02-hardening-2026-12-17.md`, then superseded it with `g1-domain-contract-v03-hardening-2026-12-17.md`; the current hardening candidate carries the two changed design docs on off-integration candidate branch `devin/g1-domain-contract-v02-hardening` at `a888272018ffe7f72ad741db603ed6e5ac4e1070`. The integration commits carrying the notices intentionally contain no docs changes, consistent with the CTO hard-freeze/batch posture.

Independent Compliance inspection confirms that the v0.3 candidate substantively addresses the four residuals:

| Compliance residual | v0.3 design-canon assessment |
|---|---|
| HDC-R1 — party relationship/control evidence absent | **Responsive.** Adds an independent party relationship/control dimension and `PartyRelationshipEvidence` with direct/indirect ownership chains, exact integer `ownershipBasisPoints`, common ownership/control, management/operations/decision influence, family/proxy/nominee, support/guarantee/financial dependence, independence evidence, jurisdiction, valid time, correction lineage, source refs, and exact artifact binding. Unknown/broken chains fail closed and are never independence. |
| HDC-R2 — classification/review artifacts not hash/version bound | **Responsive.** Adds immutable/review artifact references with artifact kind, exact ID/version/lowercase-SHA-256 hash, canonical serialization, reviewer party/authority class, factual/arrangement/population/jurisdiction scopes, reviewed/valid times, supersession lineage, and source refs. `classificationReview` now uses that shape. Verified/approved use requires non-null reviewer identity and non-unknown authority. Substitution must create detectable lineage. |
| HDC-R3 — snapshot `complete` can be misread as legal readiness | **Responsive.** Renames the snapshot state to `domainCompleteness`/`domain_complete`, states that it is not legal/document/contract-generation/signing/payroll/settlement/classification/external-operational readiness, and adds nullable compliance-controlled `ContractCanonReadiness` with document family/manifest, signed elections, template/generated immutable artifact refs, unresolved blanks/blockers, financing election, exact related-party matrix artifacts/gate, approvals, validity, and lineage. `null`/`not_evaluated` is never ready. |
| HDC-R4 — activation vocabulary underspecified | **Responsive.** Adds independent machine-visible activation gates for source-observed existence, synthetic internal analysis, contract-package generation, signature execution, payroll setup/pay execution, contractor settlement posting, external operational activation, and termination/suspension/correction transitions. Gate decisions carry status, reasons, owning authority, evidence artifacts, audit event, and decision time. The resolver may directly mark only source observation and synthetic analytical visibility. |

v0.3 further strengthens the original responsive design in ways directly material to Compliance's prior precision conditions:

- `ImmutableArtifactRef` is now the base exact artifact reference: artifact kind, ID, version, lowercase SHA-256 hex hash, canonical serialization, source-object lineage, and supersession lineage are machine-visible. `ReviewArtifactRef` extends that base with reviewer identity, non-unknown reviewer authority, factual/arrangement/population/jurisdiction scope, valid time, and immutable review lineage.
- `PartyRelationshipEvidence.factValue` is tri-state. Explicit `false`, evidenced-zero ownership, empty overlap-role arrays, or negative independence facts require evidence source, evidence date, and evidence document reference; omission remains `unknown` and never becomes independence.
- Relationship direction, intermediary/`throughPartyId` chains, machine-visible overlap roles, and separate leasing/pricing/credit/disposition decision-independence facts are explicit. Missing required party classes in a scoped matrix are blocking unknowns.
- Activation gate decisions now explicitly carry tenant (`organizationId`), jurisdiction scope, valid-from/valid-through time, machine-readable required-evidence codes, deciding authority, exact immutable evidence artifacts, decision audit event, and decision time.

The v0.3 plan also makes all four Compliance probes explicit acceptance requirements for `G1-DOM-07`: `HYB-H0-RELATED-PARTY-MATRIX`, `HYB-REVIEW-ARTIFACT-HASH-BIND`, `HYB-LEGAL-READINESS-NO-DEFAULT`, and `HYB-ACTIVATION-VOCABULARY-SEPARATION`.

### 3.4 Hash-chain note

Software-factory's evidence lists CRLF working-tree SHA-256 values. Compliance independently hashed the git blob content and obtained different byte digests solely because of line-ending representation:

| Candidate file | Lines | Git-blob SHA-256 (LF content) | Software-factory working-tree SHA-256 (CRLF content) |
|---|---:|---|---|
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | 734 | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` | `9b2ba39e1d6cee9174147fa77fc292e4800cbf386d7cdbb7a894c1b22660de86` |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | 301 | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` | `3052d36df7a2788f1ab8e050d9b6d7d42ac25e16df81108f745fb35105b2aee2` |

This is not a content mismatch. Future evidence should label hash normalization explicitly. The same rule applies to patch and oracle-manifest artifacts: their compliance-relevant digests are canonical LF/git-blob digests, not incidental Windows CRLF working-copy digests.

## 4. Conditions before v0.3 design acceptance becomes implementation-grade

The v0.3 candidate is sufficient design vocabulary for Compliance's HDC residuals and materially improves the two precision concerns that remained in v0.2. Before it is converted into schema/types/resolver behavior, the following constraints must be preserved or made explicit:

1. **Artifact identity canon — design concern resolved, implementation must preserve it.** v0.3 now separates `ImmutableArtifactRef` from `ReviewArtifactRef`; artifact identity includes artifact kind, ID, version, lowercase SHA-256 hex hash, canonical serialization, source-object lineage, and supersession lineage. Implementation must not regress to mutable IDs, display labels, unversioned hashes, or hashes over non-canonical bytes.
2. **Gate scope/validity — design concern resolved, implementation must preserve it.** v0.3 gate decisions carry tenant (`organizationId`), jurisdiction scope, valid-from/valid-through time, machine-readable required-evidence codes, owning authority, exact immutable evidence artifacts, audit event, and decision time. Implementation must enforce wrong-tenant, wrong-jurisdiction, stale, wrong-scope, or hash-mismatched decisions as blocked; a snapshot timestamp alone must never revive them.
3. **Tri-state/evidence-discipline preservation.** Explicit negative facts (`false`, zero ownership, empty overlap roles, negative independence facts) are valid only with evidence source, evidence date, and immutable evidence document reference. Null/omission remains unknown. No implementation default may convert missing evidence into independence or no-relationship facts.
4. **Contract-canon projection congruence.** The `ContractCanonReadiness` adapter must not create a second applicability derivation path. It must project the compliance-controlled path's canonical applicability-fact hash, package manifest/hash lineage, signed-election artifact hash/version, TP-LP-048 matrix artifact ID/version/hash, generated artifact hashes, signing blockers, and exactly-one financing-election determination with exact scope. Missing or mismatched hashes fail closed.
5. **Reason-code ownership remains open.** v0.3 correctly narrows the remaining activation question to detailed reason-code enumeration/reuse and control-plane ownership. CTO/architect still must disposition that ownership; implementation must not invent a second contradictory control vocabulary.
6. **No implementation inference.** This design-canon PASS is not permission to begin `G1-DOM-01`, not a freeze exemption, not migration-steward ordering, and not a statement that the v0.3 docs are integrated.

`G1-DOM00-HDC-DISPOSITION` therefore changes from “absent” to **responsive off-integration candidate pending CTO/architect disposition and batch/landing posture**. It is not closed.

## 5. Conditional assessment of remaining G1-DOM-00 decisions

- **D1 party identity:** directionally correct. A minimal canonical party layer is preferable to overloading `contractors` or `performance_drivers`. Approval remains conditional on the v0.3 relationship/control evidence model being preserved.
- **D2 snapshots:** directionally correct. Derive-first with immutable, regenerable, hash/lineage-bound evidence projections matches append-only evidence doctrine. Approval remains conditional on exact artifact hash/version/scope binding and no legal-readiness inference from domain completeness.
- **D3 payroll source:** acceptable as a non-authoritative synthetic/manual source envelope posture. It must not become payroll setup, payroll execution, a payroll system of record, or a live connector authorization.
- **D4 activation vocabulary:** superseded by v0.3. The candidate gate separation is the correct canonical frame; only detailed reason-code ownership/reuse remains open.
- **D5 migration ordering:** correct. Migration steward must assign ordering only after freeze/convergence sequencing; no migration number should be invented by software-factory.
- **D6 implementation timing:** correct. Waiting for normal freeze lift is preferable. Any exemption must be narrow, pure-domain, independently reviewed, and must not include database access, consumers, legal workflow, finance, payroll, settlement, activation, or adapters.
- **D7 compliance sequencing:** confirmed with the narrowing interpretation above.

## 6. V5 oracle/money hardening patch assessment

### 6.1 GFI-R2 exact-money machinery — canon-fit PASS

The patch satisfies the Compliance exact-money requirement for the current oracle shape:

- decimal parsing is regex-gated to at most two fractional digits;
- conversion uses integer arithmetic (`major * 100 + fraction`) and rejects unsafe integer results;
- no division or floating-point arithmetic is used in the parse/conversion path;
- expectations are canonicalized to `{ unit: 'usd_cents', cents: <safe integer> }`;
- handlers must return exact tagged integer-cent objects for money expectations;
- raw numbers, unitless values, and floating-point approximations become handler errors before deep equality;
- negative controls cover raw-number failure, fractional-precision rejection, digest mismatch, byte-length mismatch, manifest-version mismatch, missing coverage, and missing approval metadata.

Compliance independently compared the patch money-key list against the host-local oracle schema shape without copying values. All 20 current money keys are covered. The 9 current non-money keys are not misclassified. This is important because silent misclassification could either weaken money controls or falsely convert counts/statuses into cents.

The two extra patch keys, `annual_usd` and `monthly_usd`, are explicit USD names and are acceptable forward/defensive coverage. Because oracle digest pinning fails closed on oracle changes, any future oracle revision that adds money fields cannot silently become binding without a new approved manifest and key-coverage review.

### 6.2 GFI-R1 oracle-pin machinery — canon-fit PASS, with exact wiring condition

The patch implements the required non-confidential oracle manifest schema and enforcement shape:

- exact document IDs and plain file names;
- document version;
- SHA-256 and byte length;
- approval owner/date;
- explicit supersession lineage;
- missing/extra/duplicate document pin rejection;
- malformed manifest rejection;
- optional enforcement when a manifest is present;
- required enforcement through `V5_REQUIRE_ORACLE_MANIFEST=1`;
- expected manifest-version pinning through `V5_ORACLE_MANIFEST_VERSION`.

This satisfies the machinery dimension of `FIXTURE-ORACLE-PIN`. The control cannot flip operationally until the patch lands, the approved manifest is wired exactly, and post-landing validation proves required-mode behavior at the final candidate.

### 6.3 Compliance-scoped initial oracle manifest

Compliance has issued `v5-oracle-manifest-compliance-pin-2026-12-17.json` as the initial approved oracle-identity pin.

Manifest identity:

- canonical LF/git-blob SHA-256: `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737`
- canonical LF/git-blob bytes: `1131`
- manifest version: `2026-12-17.compliance-pin.v1`

Pinned oracle identities:

| Document ID | SHA-256 | Bytes |
|---|---|---:|
| `v5.reference-test-fixtures` | `706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c` | 3024 |
| `v4.golden-fixture-spec` | `535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3` | 3451 |

The source documents do not embed self-version metadata, so the manifest uses explicit Compliance-assigned pin versions. `supersedes` is empty because this is the initial approved pin lineage, not because prior unapproved drafts are denied existence. Future oracle changes must create a new manifest version with explicit supersession; silent host-file edits are invalid for binding use.

Approval scope is deliberately narrow: these exact files are approved as synthetic validation oracle inputs. This does **not** approve the commercial/legal substance of V5 planning, customer pricing, contract terms, production activation, or any generated legal document.

### 6.4 Product/evidence boundary condition

The approved manifest copy in `lane-evidence/compliance/` is governance evidence. Product validation must not depend on lane evidence as a hidden product-input source. Before binding use, one of the following must occur:

1. the exact canonical LF/git-blob manifest content is intentionally landed in a product-owned candidate path such as `tests/fixtures/v5/oracle-manifest.json` as a reviewed non-confidential validation fixture; or
2. the binding operator supplies the exact manifest through an approved environment-controlled path and records the manifest SHA-256/bytes in the run evidence.

The first option is cleaner for repeatable validation, but it is still a freeze-controlled validation-infrastructure landing. Any copied manifest must match canonical LF/git-blob SHA-256 `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737` exactly unless a new superseding Compliance/CTO/counsel manifest is issued. If a platform checkout materializes CRLF bytes, reviewers must compare canonical blob bytes or otherwise normalize line endings explicitly; they must not silently substitute a different working-copy digest.

### 6.5 Landing posture

Compliance gives a **canon-fit PASS** to the exact QA patch `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef` as validation-infrastructure machinery. This PASS is conditioned on all of the following:

1. freeze procedure is satisfied before landing;
2. the exact patch, or a mechanically rebased equivalent with no semantic weakening, is independently reviewed at the final candidate under the CTO's propagation doctrine;
3. the approved manifest is wired exactly as described above;
4. focused harness tests, typecheck, real-source validation, and required-manifest negative control are rerun after landing;
5. binding validation sets `V5_REQUIRE_ORACLE_MANIFEST=1` and `V5_ORACLE_MANIFEST_VERSION=2026-12-17.compliance-pin.v1`;
6. no confidential oracle content is copied into the repository.

This PASS does not itself land the patch and does not override CTO freeze/propagation rulings.

## 7. Controls that remain open

The following remain open even if the hardening patch lands cleanly and the v0.3 design candidate is adopted:

- `FIXTURE-DOMAIN-HANDLER-COVERAGE` — no V5 domain handlers exist yet;
- `V4-DOCTRINE-DOMAIN-ORACLES` — V4 doctrine parsing is still syntactic unless domain oracles/reasoned dispositions land;
- `CONTRACT-CANON-SEPARATION` — finance/outcome fixture results must never be represented as C-1/C-2/C-2A/H-0 closure;
- `CONFIDENTIAL-ORACLE-BOUNDARY` — must remain continuously enforced;
- `G1-DOM00-HDC-DISPOSITION` — responsive v0.3 candidate exists, but CTO/architect disposition and batch/landing posture remain open;
- SEM-R1 through SEM-R3 — open pending signature-envelope hardening owner action;
- C-1/C-2/C-2A/H-0 implementation — still absent from the controlled implementation surface.

## 8. Acceptance probes affected or required

| Probe/control | Current compliance disposition |
|---|---|
| `FIXTURE-ORACLE-PIN` | Machinery canon-fit PASS in unlanded patch; initial Compliance manifest exists. Operational pass only after exact landing/wiring and post-landing required-mode validation. |
| `FIXTURE-MONEY-UNITS` | Machinery canon-fit PASS in unlanded patch. Operational pass only after exact landing and post-landing negative/positive controls rerun. |
| `FIXTURE-DOMAIN-HANDLER-COVERAGE` | Open; no handlers. |
| `V4-DOCTRINE-DOMAIN-ORACLES` | Open; syntactic parse only. |
| `G1-DOM00-HDC-DISPOSITION` | Responsive off-integration v0.3 candidate exists; open pending explicit CTO/architect disposition and hard-freeze/batch landing/adoption posture. |
| `HYB-H0-RELATED-PARTY-MATRIX` | Design vocabulary now responsive in v0.3; implementation probe remains open. |
| `HYB-REVIEW-ARTIFACT-HASH-BIND` | Design vocabulary now responsive in v0.3; implementation probe remains open, with immutable artifact identity/canonical serialization discipline required. |
| `HYB-LEGAL-READINESS-NO-DEFAULT` | Design vocabulary now responsive in v0.3; implementation probe remains open, with exact compliance-projection congruence required. |
| `HYB-ACTIVATION-VOCABULARY-SEPARATION` | Design vocabulary now responsive in v0.3; implementation probe remains open, with tenant/jurisdiction/valid-time enforcement and owning-control-plane precision required. |

## 9. Bottom line

The v0.3 off-integration design candidate is a strong and substantively complete response to Compliance's HDC-R1 through HDC-R4 design residuals. It should be the baseline for any further G1-DOM-00 disposition; the original packet should not be dispositioned without it. Adoption still requires CTO/architect disposition and hard-freeze/batch handling, and implementation remains blocked.

The oracle/money hardening proposal is a strong validation-infrastructure response to GFI-R1/GFI-R2 and receives Compliance canon-fit PASS subject to exact landing/wiring conditions. The Compliance initial oracle manifest removes the approval-metadata blocker for validation-oracle identity only.

No product implementation is authorized by this review, and legal redline/document regeneration remains prohibited because C-1/C-2/C-2A/H-0 repair has not landed.
