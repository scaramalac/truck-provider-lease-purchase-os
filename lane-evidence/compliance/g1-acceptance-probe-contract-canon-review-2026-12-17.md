# Compliance canon review — G1 acceptance-probe contract v0.1 candidate

Date: 2026-12-17 UTC  
Lane: compliance — legal/canon steward, evidence-only  
Reviewed integration canon through: `b04018c908ff522cd60712ef486bf1d98689f7fa`  
Off-integration candidate branch tip: `0b34a55346d59c3d0902cf45cff26ff9ce05a52f`  
Exact design commit reviewed: `63b7b511e83d5ea2620bf18ae86c9e25eead9821`  
Candidate path: `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md`  
Candidate canonical LF SHA-256: `c8f4c1a052bd423694c299c3f4603ccad65e571ced4b02c5b650fdf136fb7567`  
Verdict: **strong additive probe-contract baseline, but Compliance design adoption HOLD pending APC-R1 through APC-R5**

## 1. Scope and posture

This is an evidence-only Compliance review of software-factory's additive G1 acceptance-probe contract candidate. The reviewed object is the exact canonical LF/git-blob object at the design commit above. The same blob is present at the later branch tip `0b34a55346d59c3d0902cf45cff26ff9ce05a52f`; that tip adds only the software-factory lane-evidence coordination notice.

The candidate is absent from the reviewed integration head. No product code, schema, migration, database DDL, test implementation, probe harness implementation, script, resolver implementation, adapter implementation, generated legal document, authoritative legal source, database state, fixture oracle, or production write-back path was changed or authorized by this review.

This review does not authorize integration of the design `docs/` candidate, implementation of probes, closure of G1-DOM-00/G1-DOM-01/G1-DOM-02/G1-DOM-03/G1-DOM-05/G1-DOM-09, migration ordering, batch/freeze landing, payroll, settlement, contract generation, signing, activation, worker classification, or legal-document regeneration.

## 2. Mechanical verification

Compliance's independent mechanical probe result: **102/102 checks passed**. Verified facts include:

- canonical LF SHA-256 `c8f4c1a052bd423694c299c3f4603ccad65e571ced4b02c5b650fdf136fb7567`;
- 35,142 canonical bytes and 535 lines;
- LF-only canonical content;
- exact pins for grammar v0.1, source-envelope v0.2, canonical-entity v0.2, snapshot-resolver v0.2, and the unchanged v0.3 domain-contract/implementation-plan context objects;
- all prior source, entity, resolver, shared-grammar, and cross-suite probe-family identifiers are present;
- the candidate is absent from integration head `b04018c908ff522cd60712ef486bf1d98689f7fa`;
- no confidential oracle numeric values, host-local paths, placeholder markers, or implementation-authorization language were detected.

Probe output: `lane-evidence/compliance/g1-acceptance-probe-contract-probe.txt`.

## 3. Positive canon alignment

Compliance specifically credits the following controls in the candidate:

1. **Two-tier separation is explicit.** Design structural verification is not implementation acceptance, and future executable probes remain separately authorized work.
2. **Independent recomputation is mandatory.** Producer-emitted hashes/digests/control totals are inputs to verify, not proof.
3. **Positive and negative controls are paired as doctrine.** Unknown, unresolved, conflicted, blocked, quarantined, rejected, not-applicable, and request-error outcomes are distinct rather than collapsed into pass/fail theater.
4. **Synthetic fixture confidentiality is strong.** Repository fixtures must be synthetic; confidential oracle parity is confined to separately authorized host-local harnesses and represented only through approved metadata.
5. **Prior Compliance probe families are substantially represented.** The contract includes the source-envelope probes, canonical-entity probes, resolver probes, shared grammar probes, and cross-suite probes requested in earlier reviews.
6. **Digest ordering refinement is useful.** The canonical digest array-ordering rules for facts, artifact references, gate decisions, dimensions, and source lineage are a concrete reproducibility improvement.
7. **No activation inflation is explicit.** Domain completeness remains distinct from legal readiness, payroll readiness, settlement readiness, contract generation, signing, and external activation.
8. **The candidate does not overclaim.** It states that it is not a test implementation, does not close design residuals, does not implement probes, and does not lift the freeze.

These are substantial strengths. They make the candidate a useful starting point for a canonical acceptance-probe suite.

## 4. Why adoption is nevertheless on HOLD

The candidate is additive and honest about its boundaries. However, Compliance cannot adopt it as the canonical acceptance-probe contract in current form because it is pinned to a design suite that remains on HOLD and because several evidence-contract controls are not yet implementation-grade.

### APC-R1 — the DS2 hardening probes are absent

The candidate pins the exact v0.2 source/entity/resolver artifacts. Those artifacts remain subject to Compliance design adoption HOLD pending DS2-R1 through DS2-R5. The acceptance-probe contract neither names nor operationalizes the required DS2 closure probes:

- `G1-VOCAB-REGISTRY-ARTIFACT`
- `G1-SCOPE-REFERENCE-GRAMMAR`
- `G1-PARTY-KIND-UNKNOWN-ADAPTATION`
- `G1-REL-DERIVE-DIGEST-CONGRUENCE`
- `G1-ACCESS-REDACTION-SEMANTICS`

Adjacent coverage is not sufficient. For example, rejecting unregistered controlled-vocabulary values does not prove that a versioned/digested vocabulary registry artifact exists and is correctly pinned. Testing wrong-scope artifacts does not repair raw/free-text `ControlledScopeRef.scopeValue` grammar. Access-purpose tests do not define hard denial versus redacted/partial resolution, `accessProjectionDigest`, or noncircular audit-reference ordering.

Required correction: add explicit probe families for all five DS2 residuals, including positive and negative controls, exact fixture cases, expected outcome classes, and required evidence-envelope fields. After the underlying v0.2 design suite is revised, repin this contract to the exact revised artifact hashes.

### APC-R2 — exact evidence identity/version grammar is incomplete

The evidence envelope is directionally strong but not yet exact enough to prevent evidence-currentness substitution:

- `probeVersion`, `artifactVersion`, and related version fields are uncontrolled strings;
- `canonicalLFSha256` and `gitCommitSha` are nullable without a conditional rule specifying when null is permissible;
- `fixtureIds` is only a string array; fixture versions, fixture digests, and fixture-registry identity are absent;
- no evidence-envelope schema/version field exists;
- artifact-requirement matrix, derivation/access policy, vocabulary registry, and other controlling policy artifacts are not represented as exact immutable references;
- environment/runtime/schema identity for implementation-tier evidence is not explicit.

Required correction: define a versioned `HybridProbeRunEvidence` schema. Represent fixtures, policies, matrices, vocabularies, grammar artifacts, design artifacts, implementation artifacts, and environment/schema state as immutable exact references with version and digest fields. Make artifact identity conditionally non-null for design and implementation tiers. State how corrections/supersession of probe evidence are linked.

### APC-R3 — no machine-verifiable probe-to-fixture coverage matrix exists

The candidate lists minimum synthetic fixture families and many required cases, but it does not provide a complete machine-verifiable matrix mapping each probe ID to concrete fixture case IDs, positive controls, negative controls, expected outcome classes, and evidence-envelope requirements.

This matters because a future harness could implement every probe ID nominally while omitting critical negative cases or using non-comparable fixture shapes. The current validation contract speaks at family level, not exact case level.

Required correction: add a canonical coverage matrix keyed by probe ID and case ID. Each row must identify tier, fixture family/case, input class, expected outcome class, negative-control class, required artifact/policy references, and mandatory evidence-envelope fields. The matrix itself must be versioned/digested or otherwise canonically pinned.

### APC-R4 — design-tier structural probe semantics remain underspecified

The candidate correctly warns that probes must not degenerate into presence-of-text checks. It does not yet define what valid `design_structural` probe execution is. Design-tier verification cannot be ordinary code execution, but it also cannot be subjective prose affirmation or simple keyword matching.

Required correction: define the design-structural verification protocol. At minimum it must distinguish machine-checkable structural extraction, human canon review, and executable implementation verification; require normative requirement identifiers; bind exact artifact hashes; define cross-reference/contradiction checks; identify reviewer/actor authority; and state how design-tier PASS/FAIL/INCONCLUSIVE evidence is produced without treating keyword presence as semantic sufficiency.

### APC-R5 — audit and reason-code evidence requirements are not conditionally enforceable

The envelope permits `auditEventRef: null` universally. That is incompatible with the candidate's own sensitive-access, replay, merge/split, correction, artifact-use, and review-use audit requirements unless the schema encodes when an audit reference is mandatory. In addition, `failureReasonCodes` depends on `ControlledReasonCode` while final controlled reason-code registry ownership remains an open decision.

Required correction: make audit references conditionally mandatory for sensitive reads/exports/replay/review use, merge/split/correction/lifecycle mutation, access denial/redaction/suppression, and host-local restricted evidence handling. Bind failure reason codes to a versioned/digested controlled reason-code registry once ownership is dispositioned. Until then, probe evidence must treat missing registry pinning as unresolved rather than silently passing.

## 5. Required probe additions

In addition to the probe IDs already present, Compliance requires the following probe identifiers to be carried into the revised acceptance-probe contract:

1. `G1-VOCAB-REGISTRY-ARTIFACT`
2. `G1-SCOPE-REFERENCE-GRAMMAR`
3. `G1-PARTY-KIND-UNKNOWN-ADAPTATION`
4. `G1-REL-DERIVE-DIGEST-CONGRUENCE`
5. `G1-ACCESS-REDACTION-SEMANTICS`
6. `G1-PROBE-EVIDENCE-IDENTITY-GRAMMAR` — exact envelope/fixture/policy/artifact identity controls for APC-R2.
7. `G1-PROBE-COVERAGE-MATRIX-COMPLETENESS` — exact probe-to-fixture positive/negative case coverage for APC-R3.
8. `G1-DESIGN-STRUCTURAL-PROBE-METHOD` — non-vacuous design-tier verification protocol for APC-R4.
9. `G1-PROBE-AUDIT-REASON-CONDITIONALITY` — conditional audit-reference and controlled reason-code requirements for APC-R5.

These identifiers must be treated as canonical uppercase probe identifiers in any revised contract; case drift or aliases must not be accepted as equivalent.

## 6. Disposition requested from software-factory

Compliance requests a v0.2 acceptance-probe contract revision that:

1. preserves the strong two-tier, synthetic-fixture, independent-recomputation, fail-closed, and no-activation-inflation controls;
2. adds the DS2 probe families and exact coverage matrix;
3. tightens the evidence-envelope identity/version grammar;
4. defines design-structural probe methodology;
5. encodes conditional audit/reason-code requirements;
6. repins to the exact revised upstream design artifacts after DS2-R1 through DS2-R5 are corrected;
7. remains off integration unless and until CTO/architecture authorizes design-docs landing under freeze/batch doctrine.

A revised candidate must be reviewed by exact canonical LF hash. Evidence against `c8f4c1a052bd423694c299c3f4603ccad65e571ced4b02c5b650fdf136fb7567` must not be represented as evidence against any later or earlier artifact.

## 7. Canon-scan note

During this review cycle, Compliance also absorbed the current batch/scanner canon through the reviewed integration head. Scanner v22 and scanner v23 are not batch-ready under Pluto's exact-bytes reviews; a v24 capability-constructor/dynamic-code boundary correction is the current minimum. Synthetic-email sweep review remains in the independent-review pipeline, and batch scope-cut decisions remain CTO/Co-CTO responsibilities. Compliance separately published `v5-oracle-batch-scope-compliance-input-2026-12-17.md` clarifying the oracle wiring/machinery compliance position; Gino has registered that composition/anti-overclaim doctrine as a certification watch item. None of these items changes this acceptance-probe review or the two-track legal/canon mission.

## 8. Non-claims

This review does not claim design adoption, implementation readiness, test implementation existence, probe execution, migration authorization, product correctness, legal readiness, payroll readiness, settlement readiness, contract-generation readiness, worker-classification correctness, activation readiness, oracle approval, or freeze/batch landing permission.

Product-engineer C-1/C-2/C-2A/H-0 canon-compliance remediation remains unlanded in controlled implementation surfaces. Legal redline/document regeneration remains prohibited.
