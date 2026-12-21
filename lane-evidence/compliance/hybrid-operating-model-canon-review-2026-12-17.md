# Hybrid operating-model domain contract — compliance canon review

Date: 2026-12-17  
Lane: compliance / legal-canon steward  
Reviewed integration head: `489bf1d5c299299bc5efb02e413ccd1f6cef7038`  
Reviewed artifacts: `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md`, `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md`  
Review posture: independent evidence-only legal/canon review. No product code, schema, legal source, generated document, migration, fixture oracle, or database state was modified.

## 1. Verdict

The hybrid operating-model contract is a strong and substantially canon-aligned architecture baseline. It correctly rejects the central category error that the Illinois/V5 legal analysis also identified: operating model, worker relationship evidence, legal classification review, compensation method/channel, asset ownership/control, payer entity, jurisdiction, and time must be independent facts rather than a single contractor-type label.

Compliance therefore concurs with the design direction. However, the contract is **not yet sufficient legal/canon evidence for implementation or activation-dependent consumers**. Before G1 schema/resolver/legal-bridge work is treated as canon-fit, four hardening residuals must be dispositioned:

1. **HDC-R1 — party relationship/control evidence is absent.** The model records asset party roles but not the ownership/control/affiliation/family/proxy/nominee relationship facts needed by H-0 and Illinois 820 ILCS 405/212.1 analysis.
2. **HDC-R2 — classification/review artifacts are not hash/version bound.** `reviewArtifactId` is only an identifier; source payload hashes are nullable; reviewer authority, exact artifact version/hash, immutable lineage, and scoped substitution controls are not yet canonical.
3. **HDC-R3 — snapshot `complete` can be misread as legal readiness.** The dimension snapshot does not carry legal document applicability, exact elections, template/artifact hashes, unresolved signing blockers, or related-party execution gates. It must be explicit that domain completeness is not contract-generation/signing/activation readiness, or a separate legal-readiness dimension must be added.
4. **HDC-R4 — activation vocabulary is underspecified.** The contract uses activation posture broadly while the implementation plan leaves activation-block vocabulary as an open decision. Read-only observation, synthetic internal activation, legal contract execution, payroll activation, settlement-posting eligibility, and external operational activation must be separate gates.

These are hardening residuals, not a rejection of the design. The current design-only posture is correct and must remain unchanged until the residuals and the pre-existing C-1/C-2/C-2A/H-0 remediation are resolved.

## 2. Positive canon controls independently verified

### 2.1 Correctly design-only and non-operational

The domain contract states that it authorizes no schema migration, production activation, contract execution, payroll or settlement posting, money movement, worker classification, employment decision, or live external adapter write (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:3-6`). The implementation plan repeats that it authorizes no implementation by itself and remains subject to freeze, migration-steward numbering, CTO routing, independent review, and legal/financial gates (`docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md:3-7`).

This is the correct posture.

### 2.2 Operating model is not worker classification

The contract defines `lease_purchase`, `managed_owner_operator`, and `company_fleet` as operating-model families while `w2`, `observed_1099`, and `unknown` are observed worker-relationship evidence states rather than legal classification conclusions (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:31-44`). It also states that a tax form is evidence only, never proof of legal classification, and that compensation percentage and asset ownership are not worker-status facts (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:63`).

This directly matches the compliance canon underlying C-1 and the Illinois/V5 analysis.

### 2.3 Required independence of dimensions

The contract requires independent storage/resolution of operating model, worker relationship evidence, classification review, compensation method, compensation/pay channel, asset ownership/control, operating authority, payer/engaging entity, jurisdiction, and time (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:46-61`). This is a necessary structural correction to single-axis contractor-type modeling.

### 2.4 Strong worker/channel protections

The non-negotiable canon preserves legacy LP behavior, prohibits global 1099 default/backfill, states W-2 percentage pay is wages rather than contractor settlement, blocks company-truck observed-1099 activation pending qualified review, prohibits automated classification/employment decisions, and keeps missing data unknown rather than zero (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:65-76`). The arrangement table repeats that company-truck observed-1099 is read-only analysis with new activation blocked, and unknown engagement blocks activation and definitive margin (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:367-372`).

These are correct legal-risk controls.

### 2.5 Consent-bound optional-service canon is preserved

The source-authority matrix requires exact affirmative signed election/version/hash lineage for optional services/elections and prohibits management checkbox/default/pre-marked elections (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:360`). This is directly aligned with the compliance remediation specification's C-1 signed-election requirements.

### 2.6 Compliance remediation is acknowledged as the controlling legal/document path

The contract recognizes that `lib/legal-workflow/fact-derivation.ts` currently starts from an independent-contractor population assumption and that hybrid integration must replace that assumption only through the compliance-controlled remediation path, not by weakening C-1/C-2/C-2A/H-0 (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:424`). The implementation plan makes the legal/workflow bridge strictly dependent on the compliance remediation and requires accelerated/walkaway applicability, reserve facts, optional-service signed elections, related-party artifact probes, and W-2/observed-1099 negative tests (`docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md:172-183`). Its lane-coordination notes correctly state that G1 must not create a second applicability derivation path (`docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md:262-265`).

Compliance concurs with that dependency.

### 2.7 Confidential-oracle boundary is preserved

The domain contract states that V5/V4 source documents are confidential host-local planning material and are not reproduced (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:18`). The implementation plan prohibits copying exact confidential fixture values into the repository (`docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md:16`) and again excludes copying confidential V4/V5 fixture content (`docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md:259`).

This preserves the compliance confidentiality boundary.

## 3. Residual HDC-R1 — party relationship/control evidence is absent

### Evidence

The domain dimensions include asset ownership/control as title owner, possession/control party, lessee, lienholder, lessor, and assignment (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:57`). `AssetArrangement` similarly stores party references for title owner, possession/control, lessee, lessor, lienholder, related arrangement, and authority (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:261-276`). The source-authority matrix covers asset title/lien/lease facts and prohibits treating possession/control as ownership (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:356`).

Those are necessary facts, but they are not sufficient for H-0/Illinois independence analysis. The compliance remediation specification requires TP-LP-048 ownership/control/support/guarantee/family-proxy-nominee/decision-independence rows, fact source/date, immutable artifact hash binding, and exactly-one affirmative financing election (`lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md`, especially sections around lines 231-234, 274-327, 359 and 637). The Illinois working analysis identifies TP-LP-048 and the independence matrix as central to H0 and to 820 ILCS 405/212.1-related risk (`lane-evidence/compliance/illinois-legal-revision-working-analysis-2026-12-17.md:39-42`, `:94-98`, `:134`, `:149`).

A mechanical vocabulary scan confirms the hybrid documents contain no canonical treatment of affiliation, common control, family/proxy/nominee relationships, support/guarantee, decision independence, or an ownership/control matrix except references back to the compliance remediation controls. See `lane-evidence/compliance/hybrid-domain-canon-scan-2026-12-17.txt`.

### Required disposition

Before hybrid arrangements can support Illinois/V5 legal activation or legal/document bridging, the canonical model must include a party relationship/control evidence object or equivalent dimension covering at minimum:

- direct and indirect ownership percentage/chain;
- common ownership, control, management, operations, and decision influence;
- family, proxy, nominee, guarantor, support, and financial-dependence relationships;
- independence-of-decision evidence;
- evidence source, source date, artifact reference, reviewer, review scope, valid time, expiry, and correction lineage;
- immutable artifact ID/version/hash binding;
- jurisdiction-specific applicability and blocking effect.

### Required acceptance probe

`HYB-H0-RELATED-PARTY-MATRIX`:

1. affiliated or commonly controlled equipment lessor with missing/unknown rows fails closed;
2. family/proxy/nominee/support/guarantee facts cannot be defaulted to independent;
3. tampered, stale, wrong-scope, or missing matrix artifact hash fails;
4. a complete scoped independence review can pass only for the exact arrangement/jurisdiction/time window it covers;
5. no name-similarity or management checkbox may create independence evidence.

## 4. Residual HDC-R2 — classification/review artifacts are not hash/version bound

### Evidence

`WorkerEngagement.classificationReview` contains status, `reviewArtifactId`, scope, reviewed date, and validity end (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:218-239`). The service catalog says `ClassificationReviewRegister` returns artifact status/scope/expiry/evidence without deciding classification (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:391`). However the shared `SourceObjectRef.payloadHash` is nullable (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:84-93`), and the review object has no explicit artifact version, canonical payload hash, template/hash binding, reviewer authority type, or immutable supersession chain.

The implementation plan requires immutable correction/supersession lineage where rows represent evidence or review artifacts and activation guards for company-fleet observed-1099 (`docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md:88-97`), but does not yet require exact hash binding of the review artifact itself.

This matters because the compliance remediation specification treats exact artifact hashes and tamper evidence as mandatory for financing elections and related-party artifacts, and because Compliance already found application-only hash-binding weaknesses in the signature-envelope evidence domain. A hybrid classification artifact must not repeat that weakness.

### Required disposition

A classification/legal-review artifact reference must canonically include:

- immutable artifact ID;
- exact artifact version and canonical content hash;
- reviewer identity/authority type and jurisdiction/competency scope;
- factual scope and arrangement/population scope;
- valid-from/valid-through and review date;
- supersession/correction lineage;
- whether the artifact is counsel, CPA/payroll, internal qualified review, or another authority class;
- explicit non-equivalence between artifact existence and activation permission.

### Required acceptance probe

`HYB-REVIEW-ARTIFACT-HASH-BIND`:

1. missing, mismatched, stale, wrong-version, or tampered artifact hash fails closed;
2. expired or wrong-jurisdiction/wrong-population scope fails closed;
3. artifact substitution after arrangement resolution is detectable;
4. correct exact artifact hash passes only within its scoped arrangement/time/jurisdiction;
5. classification review alone does not activate contract execution, payroll, settlement posting, or external operations.

## 5. Residual HDC-R3 — snapshot `complete` can be misread as legal readiness

### Evidence

`DimensionSnapshot` contains arrangement, engagement, asset, enrollment, completeness, unresolved dimensions, conflicts, and lineage (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:317-336`). It does not contain legal package applicability, signed election lineage, template/generated artifact hashes, unresolved signing blockers, or related-party execution gates. Consumers are told to use `complete` snapshots or carry forward incomplete/conflicted/blocked state (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:336`).

The contract does elsewhere state that contract generation and signature activation are non-goals (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:451-455`), and the implementation plan correctly defers the legal/workflow bridge until after compliance remediation (`docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md:172-183`). Nevertheless, the unqualified word `complete` is hazardous in a system whose consumers include control/risk, opportunity, analytics, portal, and later legal workflow. A domain-complete snapshot is not evidence that a worker/business/equipment arrangement is legally documentable, signable, executable, or activatable.

### Required disposition

Either:

1. rename or document the field as `domainCompleteness` only and prohibit any legal/activation inference from it; or preferably
2. add a separate `legalReadiness` / `contractCanonReadiness` dimension with explicit states and evidence for:
   - applicable legal document family/manifest version;
   - exact affirmative elections and service-specific artifacts;
   - template/generated artifact hash binding;
   - unresolved material blank/signing blockers;
   - financing election and related-party execution gates;
   - counsel/business approval status where required;
   - contract-generation versus signing versus activation separation.

### Required acceptance probe

`HYB-LEGAL-READINESS-NO-DEFAULT`:

1. a domain-complete snapshot without legal/package facts still blocks contract generation, signing, payroll activation, settlement posting, and external operational activation;
2. missing signed elections or unresolved material blanks cannot be hidden by domain completeness;
3. W-2/observed-1099 negative cases fail closed even when domain facts are otherwise complete;
4. the compliance remediation probes remain authoritative and cannot be overridden by the hybrid resolver.

## 6. Residual HDC-R4 — activation vocabulary is underspecified

### Evidence

`ArrangementStatus` includes `draft`, `synthetic_active`, `observed_external`, `suspended`, `terminated`, and `blocked_pending_review` (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:149-155`). The arrangement decision table uses activation posture for legacy LP production gating, managed-OO design/analytics, company-truck observed-1099 read-only analysis, and unknown-worker blocking (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md:367-372`). The implementation plan correctly makes activation-block vocabulary an open pre-code decision (`docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md:28`) and states that even complete implementation produces only analytical/design readiness (`docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md:17`).

Because the same word “activation” can mean imported existence, internal synthetic modeling, legal contract execution, payroll eligibility, settlement-posting eligibility, or external operational activation, the vocabulary must be made explicit before schema constraints are written. Otherwise a future guard may treat a scoped classification artifact as sufficient activation permission, or confuse synthetic/read-only status with operational readiness.

### Required disposition

Define separate machine-visible gates for at least:

1. source-observed/imported existence;
2. synthetic internal analytical activation;
3. eligibility for contract-package generation;
4. eligibility for signature/execution;
5. payroll setup/pay execution eligibility;
6. contractor settlement posting eligibility;
7. external operational activation/dispatch/equipment use;
8. termination/suspension/correction transitions.

Each gate must identify required evidence, artifact hash/version, authority, valid time, tenant, jurisdiction, and blocked reasons. A classification review artifact may be necessary for some gates but is never sufficient for all of them.

### Required acceptance probe

`HYB-ACTIVATION-VOCABULARY-SEPARATION`:

1. company-truck observed-1099 can exist as read-only analytical evidence without becoming operationally active;
2. synthetic internal activation does not imply contract/signature/payroll/settlement/external activation;
3. no single `approved_within_scope` review artifact crosses all gates;
4. unknown/incomplete/conflicted dimensions block each dependent gate explicitly rather than silently;
5. audit evidence records which exact gate changed, under which artifact/version/hash, and by which authority.

## 7. Compliance interpretation of the G1-DOM-07 dependency

The implementation plan says compliance remediation must land first “or be explicitly sequenced by CTO” (`docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md:174`). Compliance interprets that clause narrowly: CTO may sequence implementation order, but no sequencing decision may weaken the acceptance requirement that the C-1/C-2/C-2A/H-0 probes pass before hybrid-aware TP-LP applicability, signing readiness, or production contract generation is claimed. The implementation plan's own acceptance language already points in that direction by requiring the compliance remediation probes to remain passing (`docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md:183`).

The product-engineer implementation surface remains unchanged at the reviewed head, so the prohibition on legal redline regeneration remains active.

## 8. Currentness of pre-existing compliance deliverables

At `489bf1d5c299299bc5efb02e413ccd1f6cef7038`:

- contract-generation controlled scope diff from the remediation-spec baseline is empty;
- controlled legal-package source/generator/validator diff from the Illinois/V5 baseline is empty;
- C-1/C-2/C-2A/H-0 implementation-code surface diff is empty;
- signature-envelope files `0136_legal_audit_export_event_index.sql`, `0155_signature_envelope_document_immutability.sql`, and `tests/unit/legal-lifecycle-operations.test.ts` remain present, with no new compliance-observed semantic hardening.

Mechanical output is recorded in `lane-evidence/compliance/hybrid-domain-canon-scan-2026-12-17.txt`.

## 9. Bottom line

Compliance does not object to the hybrid domain contract as a design baseline. It is directionally correct and notably better than a single contractor-type model. The required next step is not implementation; it is explicit disposition of HDC-R1 through HDC-R4 plus CTO/migration-steward decisions already identified by software-factory. Until then, G1 evidence must be described as domain-design readiness only, not legal/canon readiness, worker-classification readiness, contract-generation readiness, payroll readiness, or activation readiness.
