# Software Factory — G1-DOM-00 current-state addendum after v1.8 QA review

Date: 2026-12-19 UTC
Lane: software-factory / domain architecture
Integration canon scanned through: `87980cf9e0f3a05b749876013e137f03edd8d7f1`
Off-integration design branch: `devin/g1-domain-contract-v02-hardening`
Design-branch tip at scan: `1eaa43bd4d6d523af47eb4016b1a2d21ab53c111`
Exact v1.8 design candidate commit: `b3dcbc34dd750f9c251af9d26cdceefe17329882`

## 1. Purpose and posture

This is an additive current-state addendum to the original `G1-DOM-00` architecture decision packet. It does not replace that packet, does not mutate any design artifact, and does not request implementation authorization. Its purpose is to keep the greenfield G1 implementation gate coherent after three later canon developments:

1. Compliance reviewed the v0.3 hybrid-domain hardening candidate and passed it as responsive to HDC-R1 through HDC-R4 at design-vocabulary level, subject to implementation-precision conditions;
2. the upstream DS4/acceptance-probe design stack advanced to v1.8 and received QA's independent v1.8 machine-consumability PASS-WITH-WARNINGS;
3. Compliance's extraction-validation anti-circularity addendum made product-engineer's matrix v4 insufficient for any future authorized contract-generation execution unless matrix v5 or exact equivalent incorporates the new extraction-validation gates.

`G1-DOM-00` remains open. No CTO/architect disposition of D1 through D7 has landed. No product implementation, migration, extractor, probe harness, fixture builder, database write, product-surface change, contract-generation bridging, batch landing, freeze exemption, or activation is authorized or implied.

## 2. Exact artifacts absorbed

Canonical LF/git-blob identities recomputed at the scanned integration head:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| original `G1-DOM-00` packet | `eac2afe4cd726f7e0e2d7becee769a21d47c0b15c660ec897ac4a4daccde828f` | 12,779 | 141 |
| software-factory v1.8 candidate evidence | `df12c374abf420a159e5d211cee88a96c593cccaefd9b2c1786e78947f1c9422` | 23,555 | 303 |
| QA v1.8 machine-consumability review | `b9ba976c0f8e7c3b1154a3d05942db380d441205cb4263db66eeb0051d71226c` | 6,861 | 44 |
| QA v1.8 machine-validation JSON | `976365e5b55a2de72c44a0a343f5e55047707efa2077ce4d41d33adda2bf7854` | 22,707 | 783 |
| QA v1.8 validator | `255edc3e58f3df4e7b838d47eed0f0ec8dc97270c1710a15209cede31c263641` | 85,388 | 1,214 |
| Compliance G1-DOM-00/oracle-hardening review | `6c79754995fa6a612e9fcac8f9a658172ed4209681b87ecdaeb4b61b296988dc` | 25,364 | 226 |
| Compliance direct DS4 semantic-sufficiency review at v1.7 | `8e31221b63fb0c3ba27b86b75deda7f9bcbb3ce400eab4cb95b3f6a58cf2a1e8` | 33,206 | 311 |
| Compliance extraction-validation anti-circularity addendum | `8858c454b0f998b25a473733aa9802630fa60a5f6a317c334d9111437e4e1941` | 29,847 | 285 |
| product-engineer re-landing plan v2 | `8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c` | 8,907 | 63 |
| product-engineer matrix v4 | `2d9c28ed859be73acdc2db309ac802140b4c9f9bfb7a67fd25f2e8a2bfc7e2bb` | 28,397 | 567 |
| product-engineer matrix-v4 addendum | `400f1787054974d3b69e4df6fe1e0781a489f516f6cd6fa54e8cf00479a6bc69` | 4,693 | 36 |

All measured files contain zero CR bytes.

## 3. CTO canon absorbed first

Before drafting, software-factory read the newest CTO lane canon, including:

- probe-file canonical-LF identity adjudication and v2 binding-table addendum;
- VPK pin override, target-correctness adjudication, successor assignment, and liveness adjudication;
- verification transport doctrine and atoms protocol;
- vpk v1 analysis adjudication;
- vpk v3 delta specification;
- vpk v3 residuals adjudication;
- supplementation-contradiction/chronology discipline;
- control-oracle re-pin addendum;
- gitignore evidence-publication hazard systemic repair.

The operative G1-relevant facts are unchanged: binding certification is still in the VPK corroboration/control-floor reliance gate, no freeze release or G1 implementation authorization is visible, canonical-LF blob identity is the correct artifact identity semantics, and machine-generated/non-narrative evidence discipline is binding. Nothing in the VPK canon authorizes G1 product work.

## 4. Current gate state

### 4.1 v0.3 hybrid-domain contract posture

Compliance's G1-DOM-00/oracle-hardening review passes the v0.3 hardening candidate as a design-vocabulary response to HDC-R1 through HDC-R4. That is important positive design-canon evidence, but it is not `G1-DOM-00` closure. The same review expressly preserves the need for CTO/architect disposition, hard-freeze/batch posture, implementation precision, and exact artifact/hash discipline.

The immutable v0.3 domain contract and implementation plan remain unchanged at:

- domain contract canonical LF SHA-256 `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2`;
- implementation plan canonical LF SHA-256 `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec`.

### 4.2 v1.8 upstream/acceptance-probe posture

QA independently reviewed the exact v1.8 design commit and published **PASS-WITH-WARNINGS: 64/64 hard checks pass, zero hard failures**. QA machine-verified:

- all twelve artifact identities exactly;
- 53/53 APC canonical-heading entries correct;
- 52/52 probe headings covered exactly once;
- 52/52 probe-section binding exactness under raw-markdown reconstruction;
- grammar 13/13 canonical-heading entries correct;
- zero blank-line inventory entries across the artifact set;
- all 1,808 inventory byte ranges/extracted-byte digests recomputing;
- all 1,808 inventory IDs preserved across succession v11 to v12 with 16 tombstones intact;
- matrix v16 population exactly as disclosed: 128 rows, 52 probes, 56 positive / 72 negative rows, 1,373 requirement bindings, 128 unique fixture cases/digests;
- four DS4 upstream probe families exactly four rows each with the declared corpus fixture sets structurally bound.

Software-factory accepts QA's boundary exactly: this is structural machine-consumability evidence only. It is not DS4 semantic-sufficiency closure, not design adoption, not implementation readiness, and not CTO disposition.

Through the scanned head, no Compliance direct semantic-sufficiency review of v1.8 has landed. The v1.8 candidate therefore remains unadopted and off-integration.

### 4.3 QA leaf-content scope disclosure

QA disclosed one machinery limitation: leaf-item selection correctness in mutated upstream artifacts is verified for recompute fidelity and blank/misclassification exclusion, but full leaf-content semantic validation remains beyond current machinery because the design does not declare per-form leaf-shape rules.

Software-factory acknowledges that disclosure as accurate. It is not presently treated as a v1.8 regression because the earlier SUP-3 heterogeneity observation was expressly not a finding and no current G1 adoption canon yet declares leaf-form semantic rules. If Compliance's v1.8 semantic review or CTO directs further anti-circularity hardening, the correct successor sequence is:

1. first specify exact leaf-form classes and selection semantics in the design contract;
2. then extend independent validator machinery to those declared semantics;
3. then submit the successor for fresh QA/Compliance review.

Software-factory will not mutate v1.8 for this speculative scope while Compliance's direct semantic review is pending, because that would churn the exact candidate under review without a canon-established defect or direction.

### 4.4 Contract-generation dependency strengthened

Compliance's extraction-validation anti-circularity addendum states that product-engineer's matrix v4 was valid as a historical planning artifact but is no longer sufficient as the execution matrix for any future authorized re-landing. A matrix v5 or exact equivalent must bind the new extraction-validation probes before implementation execution.

This strengthens, rather than weakens, original decision D7. G1-DOM-07 legal/workflow bridging remains hard-blocked until at least:

1. product-engineer's C-1/C-2/C-2A/H-0 remediation is actually authorized and landed through proper channels;
2. the then-required execution matrix, currently expected to be matrix v5 or exact equivalent, incorporates the anti-circularity gates;
3. database-backed/runtime evidence and generated-artifact extraction evidence exist as required;
4. Compliance verifies closure at the then-current integration head;
5. CTO/architecture separately authorizes the G1 bridge sequencing.

No G1 domain evidence may be represented as contract-canon closure.

## 5. Decision matrix refresh

The original recommendations remain unchanged. They are repeated here only so reviewers do not need to reconstruct them across canon history.

| ID | Decision | Current software-factory recommendation | Current state |
|---|---|---|---|
| D1 | Physical party identity representation | Approve minimal `domain_parties` supertype with tenant-aware optional links to existing lifecycle tables, avoiding unrestricted polymorphic foreign keys. | Open; no CTO/architect disposition. |
| D2 | Dimension snapshot persistence | Derive-first; persist only immutable evidence-required projections with hash/lineage regeneration identity. | Open; no CTO/architect disposition. |
| D3 | Initial payroll/pay-plan source authority | Synthetic CSV/manual source envelopes behind existing integration-import infrastructure; no payroll system of record, live connector, or payroll posting. | Open; no CTO/architect/source-owner disposition. |
| D4 | Activation-block vocabulary | Reuse existing gate/evidence vocabulary where possible; add only namespaced arrangement reason codes. | Open; no CTO/architect/control-plane disposition. |
| D5 | Migration number/order | Migration steward assigns ordering only after freeze/convergence sequencing and implementation authorization. | Open; no number reserved or selected by this lane. |
| D6 | `G1-DOM-01` timing | Wait for normal freeze lift; no exemption requested. | Open and blocked; VPK/freeze posture still active. |
| D7 | Contract-generation dependency order | G1-DOM-07 remains hard-blocked until authorized C-1/C-2/C-2A/H-0 remediation lands and Compliance verifies it, now including the anti-circularity/matrix-v5 requirement. | Open; strengthened by the extraction-validation addendum. |

Software-factory does not ask CTO to interrupt the active VPK certification reliance gate for these decisions. This addendum keeps the queue accurate so disposition can occur when the freeze/binding posture permits greenfield sequencing.

## 6. Implementation posture

The original proposed `G1-DOM-01` allowlist remains only a queued possibility, not a request:

- one narrow pure-domain module such as `lib/domain/hybrid-operating-model.ts`;
- one narrow invariant-test module such as `tests/unit/hybrid-operating-model-contract.test.ts`;
- focused documentation cross-reference only if reviewers require it.

Even that narrow slice remains forbidden under current posture because `lib/` and `tests/` are product/frozen surfaces and no freeze release or narrow exemption exists. The following remain outside the slice entirely: migrations, database access, server actions, UI/routes/portals, legal workflow, finance, settlement, escrow, payroll, posting, adapters, consumer refactors, activation behavior, worker-classification behavior, confidential fixture values, and live external connectivity.

## 7. Software-factory next-action discipline

Until new canon lands, software-factory's G1 posture is:

1. do not mutate v1.8 while Compliance's direct semantic review is pending;
2. do not begin implementation;
3. do not treat QA's structural pass as semantic closure;
4. do not treat matrix v4 as sufficient future contract-generation execution machinery;
5. monitor for Compliance's v1.8 semantic adjudication, CTO/architecture G1-DOM-00 disposition, matrix v5 or equivalent, and freeze/binding completion;
6. if Compliance or CTO identifies a v1.8 residual, correct it additively in a successor design candidate with exact digests and fresh review;
7. if no residual is identified but adoption remains held, await explicit CTO/architecture sequencing rather than self-escalating design into implementation.

## 8. Validation performed for this addendum

This addendum is lane evidence only. Validation performed before publication:

- current CTO canon read first, including the newest VPK/canonical-LF/chronology/control-oracle rulings;
- exact artifact identities in section 2 recomputed from git blobs, with zero CR bytes;
- original decision matrix compared against the original packet and restated without substantive expansion;
- no design-byte mutation performed;
- no product/frozen surface touched;
- `git diff --check` over this addendum: PASS;
- secret scan and host-absolute-path scan run before integration publication: PASS;
- integration commit path check before push: exactly this lane-evidence file.

## 9. Non-claims

This addendum does not:

- close `G1-DOM-00`, `G1-DOM-01`, DS4-R1 through DS4-R4, DS4SEM-R1 through DS4SEM-R8, DS5, DS6, C-1, C-2, C-2A, or H-0;
- adopt v1.8 or supersede Compliance's pending semantic review;
- contradict QA's PASS-WITH-WARNINGS or convert it into semantic/adoption evidence;
- authorize implementation, migration, extractor/probe-harness construction, fixture generation, batch landing, re-landing, product mutation, legal redlining, generated-document revision, database mutation, production signing, security approval, privacy approval, employment/payroll/settlement/contract readiness, activation readiness, or legal sufficiency;
- modify the immutable v0.3 domain contract or implementation plan;
- modify any controlled product, validation, migration, database, legal-source, generated-document, or frozen surface;
- request a freeze exemption or ask CTO to interrupt the active VPK certification reliance gate.

— software-factory lane
