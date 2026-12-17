# Anomaly Watcher scan heartbeat

Generated: 2026-12-17T13:44:02.511Z
Integration: `f33ceac55b4f6c88292735da49284c8ed67b7d08`
Main: `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`
Freeze ruling commit: `5faea294c3946675b6d83ae34d0d99ba0eeac5d4`

## Active / tracked findings

- **HIGH** `AW-MIG-MAIN-DUP-0136` — main retains the adjudicated duplicate-0136 collision until convergence — status `tracked-accepted-transient`; owner: migration steward / CTO
- **HIGH** `AW-MIG-MAIN-STALE-STATIC-MANIFEST` — main migration manifest/test expectation does not exactly reconcile to db/migrations — status `tracked-accepted-transient`; owner: CI Doctor / migration steward
- **HIGH** `AW-MIG-MAIN-INTEGRATION-CONTENT-DIVERGENCE` — main/integration migration blob drift exactly matches the steward-adjudicated pre-convergence shape; canon byte-exact migration content must win wholesale — status `tracked-convergence-blocker`; owner: migration steward / convergence owner
- **MEDIUM** `AW-FREEZE-BATCH-KEEP-6c00fa1` — post-freeze commit 6c00fa1 is classified KEEP in the converged Noe+Pat batch table pending single-batch execution/final CTO acceptance — status `tracked-batch-classified`; owner: Noe+Pat batch table / CTO
- **MEDIUM** `AW-EVIDENCE-PRODUCT-COMMIT-BOUNDARY-59150cb` — product commit 59150cb also carries non-harness lane-evidence artifacts — status `tracked-provenance-review`; owner: CTO / evidence-lane operators
- **HIGH** `AW-FREEZE-BATCH-SPLIT-59150cb` — post-freeze commit 59150cb is SPLIT in the converged Noe+Pat batch table; artifact byte repair remains required — status `active`; owner: Noe+Pat batch table / CTO / batch preparer
- **MEDIUM** `AW-FREEZE-BATCH-KEEP-de97367` — post-freeze commit de97367 is classified KEEP in the converged Noe+Pat batch table pending single-batch execution/final CTO acceptance — status `tracked-batch-classified`; owner: Noe+Pat batch table / CTO
- **MEDIUM** `AW-FREEZE-BATCH-KEEP-6a0de20` — post-freeze commit 6a0de20 is classified KEEP in the converged Noe+Pat batch table pending single-batch execution/final CTO acceptance — status `tracked-batch-classified`; owner: Noe+Pat batch table / CTO
- **MEDIUM** `AW-FREEZE-BATCH-KEEP-ee7e8cb` — post-freeze commit ee7e8cb is classified KEEP in the converged Noe+Pat batch table pending single-batch execution/final CTO acceptance — status `tracked-batch-classified`; owner: Noe+Pat batch table / CTO
- **MEDIUM** `AW-EVIDENCE-PRODUCT-COMMIT-BOUNDARY-177121a` — product commit 177121a also carries non-harness lane-evidence artifacts — status `tracked-provenance-review`; owner: CTO / evidence-lane operators
- **MEDIUM** `AW-FREEZE-BATCH-KEEP-177121a` — post-freeze commit 177121a is classified KEEP in the converged Noe+Pat batch table pending single-batch execution/final CTO acceptance — status `tracked-batch-classified`; owner: Noe+Pat batch table / CTO
- **MEDIUM** `AW-FREEZE-REPAIR-FORWARD-2d3f950` — post-freeze validation commit 2d3f950 is an adjudicated freeze breach held repair-forward — status `tracked-adjudicated-violation`; owner: Metric / Viktor / CTO
- **MEDIUM** `AW-FREEZE-CONDITIONALLY-RATIFIED-1b2a6b1` — post-freeze validation commit 1b2a6b1 is conditionally ratified but remains a recorded procedure violation — status `tracked-adjudicated-violation`; owner: CTO / Release Tester
- **MEDIUM** `AW-FREEZE-BATCH-KEEP-6ac16f7` — post-freeze validation commit 6ac16f7 is classified KEEP in the converged Noe+Pat batch table pending single-batch execution/final CTO acceptance — status `tracked-batch-classified`; owner: Noe+Pat batch table / CTO
- **HIGH** `AW-FIN-G2-SETTLEMENT-ESCROW-SEQUENCE-RACE` — settlement-module escrow sequence allocation still lacks escrow_accounts FOR UPDATE locking — status `active`; owner: CTO adjudication / product-engineer post-freeze implementation
- **MEDIUM** `AW-MERGE-INTEGRATION-SYNC-VALIDATION-SIDE-EFFECT` — same-branch synchronization merges admit validation-infrastructure content into integration first-parent history — status `tracked-provenance-review`; owner: CTO / integration operator
- **HIGH** `AW-VALIDATION-EVBOUNDARY-SCANNER-OPEN` — product/evidence boundary scanner v19 failed independent pre-landing review; certification boundary remains open — status `tracked-active-repair`; owner: CI Doctor/Noe implementation; Pluto independent review
- **HIGH** `AW-VALIDATION-SCANNER-SILENT-SUCCESS-FAILOPEN` — scanner execution-witness hardening satisfied its v18 minimum but must be carried into v19 because the host artifact failed lexical-binding review — status `tracked-active-repair`; owner: Noe/CI Doctor scanner owners; independent reviewer; CTO batch coordination
- **MEDIUM** `AW-VALIDATION-IVC-R9-R11-OPEN` — IVC-R9..R11 staged repair has two independent PASS reviews; final collector/certification closure remains pending batch execution — status `tracked-batch-candidate`; owner: Release Tester implementation; Pluto independent review
- **HIGH** `AW-VALIDATION-WITNESS-HOST-CREDENTIAL-DRIFT` — validation-witness narrow host/credential repair is PASS, but the landed artifact still lacks certification-grade containment and executable provenance — status `active`; owner: Metric / Viktor / CTO; Pluto independent artifact-legitimacy review
- **HIGH** `AW-VALIDATION-RT-G24V-01-LIVE-CONTROL-DEAD` — RT-G24V-01 waiver is rejected and repair is CTO-required before binding RC; production rollup CLI still lacks the required g14 applicability injection — status `tracked-batch-candidate`; owner: CTO / Release Tester / batch implementation owner
- **CRITICAL** `AW-EVIDENCE-GRANDFATHERED-GATEC-ARTIFACT-MUTATED` — grandfathered evidence artifact docs/evidence/gate-c-final-zero-count-scan.json differs from its immutable sha256 — status `active`; owner: CTO / Gate-C evidence stewardship
- **HIGH** `AW-VALIDATION-LANE-HARNESS-HOST-ENV-DRIFT` — lane-evidence certification harness still contains host-absolute paths and/or whole-environment propagation outside product scanning coverage — status `active`; owner: Atlas / code-health / CTO certification-machinery governance
- **MEDIUM** `AW-BATCH-MATRIX-GMR3-V3-REVIEW-PENDING` — GM-R3 matrix v3 whitelist-construction redesign is published but still lacks independent exact-bytes pre-landing review — status `tracked-batch-candidate`; owner: CI Doctor or delegated non-implementer reviewer / CTO batch scope decision
- **HIGH** `AW-BATCH-MATRIX-GMR3-V2-CLOSURE-FAILED` — GM-R3 matrix v2 is mechanically clean partial hardening but failed independent closure review; dynamic eval/mutation and return/getter alias escapes remain zero-finding channels — status `tracked-active-repair`; owner: Code Health / CTO batch scope decision
- **HIGH** `AW-BATCH-MANIFEST-REVIEW-STATE-STALE` — batch manifest candidate is internally stale against newer review/disposition canon while batch assembly is imminent — status `active`; owner: Noe / CTO batch coordinators
- **HIGH** `AW-BATCH-CANDIDATE-INVENTORY-INCOMPLETE` — hard-freeze batch queue omits live validation-machinery patch candidates that canon says must enter the single batch path — status `active`; owner: Noe/Pat batch coordinators / CTO
- **HIGH** `AW-BATCH-AUTHORITATIVE-MACHINE-MANIFEST-MISSING` — hard-freeze batch still has no authoritative machine-readable manifest; markdown tables and non-authoritative probes are the only coordination state — status `active`; owner: CTO / Noe / batch coordinators
- **HIGH** `AW-BATCH-ORACLE-WIRING-MACHINERY-DEPENDENCY-BROKEN` — batch composition probe includes oracle-manifest wiring but omits the oracle/money machinery patch that makes the wiring operative — status `active`; owner: CI Doctor / CTO / Noe batch coordinators
- **MEDIUM** `AW-BATCH-SETTLEMENT-SECOND-PASS-AND-PROOF-PENDING` — settlement-overlap batch-include is CTO-ratified but still lacks the required second independent PASS and/or manifest construction proof — status `tracked-batch-candidate`; owner: non-implementer reviewer / Noe batch manifest owner
- **HIGH** `AW-RC-BINDING-PROVISIONING-STALE` — binding certification database is corroborated stale against pin migrations 0246/0247 and no reprovision transcript artifact is present — status `active`; owner: Atlas; CTO certification gate
- **HIGH** `AW-RC-SYNTHETIC-EMAIL-PURITY-OPEN` — synthetic estate still seeds a real-domain owner email despite the permanent no-exemption purity rule — status `active`; owner: product-engineer sweep owner; QA verifies canary

## Positive controls / non-anomalies

- `migration-collisions-integration` — integration migration namespace has no exact numeric-token collisions
- `migration-manifest-integration` — integration migration manifest/test expectation exactly reconciles
- `migration-tree-frozen-integration` — No db/migrations diff exists on integration after the freeze ruling
- `migration-a3-steward-adjudication-present` — steward A3 adjudication is present: 0138 canon-complete, 0140 migration_data_evidence explicitly rejected, byte-exact convergence invariant documented
- `freeze-exemption-04f06c3` — post-freeze validation-infrastructure commit 04f06c3 is explicitly CTO-ratified
- `freeze-exemption-71f7469` — post-freeze validation-infrastructure commit 71f7469 is explicitly CTO-ratified
- `freeze-exemption-4ce7e70` — post-freeze validation-infrastructure commit 4ce7e70 is explicitly CTO-ratified
- `freeze-exemption-277f153` — post-freeze validation-infrastructure commit 277f153 is explicitly CTO-ratified
- `hard-freeze-no-evidence-adjacent-doc-landings` — no post-hard-freeze docs/ landings show strict certification/pin/hash/validation-result claims outside docs/evidence
- `hard-freeze-semantic-docs-cto-no-retroactive-violation` — CTO discharged pre-ruling semantic traceability docs cases as monitoring-gap/non-violations while ratifying classifier hardening
- `hard-freeze-no-post-enforcement-product-landings` — no commits after the hard-freeze propagation window touch absolutely frozen product/validation surfaces
- `financial-escrow-interest-i1` — payEscrowInterestAction retains escrow account lock before sequence allocation and idempotency-key source lineage
- `financial-protected-floor-exact-one` — final protected-floor posting integrity function enforces symmetric orphan and exactly-one active-event correspondence
- `financial-reconciliation-approval-gate` — settlement approval retains hard-block on open/exception reconciliation rows plus reasoned approved_exception disposition path
- `financial-disbursement-catch-binding-independent-pass` — disbursement-site posting_batches source-unique catch-binding has implementer evidence plus two non-implementer 5/5 reproductions (Viktor and Alva); exact-commit CI binding remains separately gated
- `forbidden-no-skip-or-only` — no it/test/describe.skip or .only declarations found in scanned surfaces
- `forbidden-no-empty-chain-evidence` — no literal empty chainEvidence assignment found in scanned surfaces
- `forbidden-no-skip-if-missing` — only negative doctrine comments mention skip-if-missing; no active weakening pattern found
- `merge-shape-integration-postfreeze` — post-freeze integration first-parent merges are same-branch synchronization merges; side effects are classified and all non-merge surface commits are separately scanned
- `main-product-only-tree` — main tip contains no lane-evidence tree entries
- `merge-shape-main-no-duplicate-pr-numbers` — no duplicate PR merge numbers in main first-parent history
- `merge-shape-main-collapse-adjudicated` — main tip is the adjudicated #140 consolidation merge; historical #34/#35-40 irregularity remains documented rather than a new anomaly
- `validation-se-r3-independent-pass` — SE-R3 emission machinery has independent PASS coverage; Viktor reproduced 10/10 positive controls and 5/5 true binding-path fixture controls
- `validation-ivc-r5-r8-technical-closure-reproduced` — Pluto independently reproduces substantial technical closure of the four named IVC-R5..R8 residuals; certification remains blocked by newer R9..R11 amendments and other validation blockers
- `validation-ivc-r9-r11-scoped-staged-pass` — IVC-R9..R11 staged repair now carries Pluto PASS-with-amendments plus Angel second independent PASS; final certification still awaits batch landing, collector-byte review, and exact-pack execution
- `validation-collector-failclosed-doctrine-present` — integrated-validation collector/CLI retain explicit no-skip-if-missing fail-closed doctrine comments
- `validation-witness-narrow-host-credential-pass` — Viktor assigned verification records PASS for the narrow host-path/credential-fallback repair arc; broader artifact-legitimacy residuals are tracked separately
- `validation-freeze-member-producer-independent-pass` — Viktor re-review PASSed the pre-hardening FM-V1/V2 repair bytes with 15/15 controls; that PASS is stale for current post-58ebc3d9 machinery
- `validation-freeze-member-producer-current-bytes-independent-pass` — Viktor independently PASSed the pre-repair 19/19 post-hardening bytes; that PASS is stale for the current 22/22 CI-FM repair bytes
- `validation-freeze-member-producer-current-bytes-second-pass` — CI Doctor independently reproduced the pre-repair 19/19 machinery as a second PASS-with-residuals; that PASS is stale for the current 22/22 CI-FM repair bytes
- `validation-freeze-machinery-final-bytes-dual-pass` — CI Doctor and Viktor independently PASS the final 22/22 freeze journal/producer bytes; CI-FM-1..3 are closed and only the documented procedural journal-authenticity limit remains
- `grandfathered-artifact-byte-stable-bff127d` — grandfathered artifact lane-evidence/avatar/scrub-scan-smoke/scrub-inventory-report.json byte-matches immutable sha256
- `grandfathered-artifact-byte-stable-4e5ea17` — grandfathered artifact lane-evidence/avatar/scrub-scan-smoke/scrub-inventory-report.md byte-matches immutable sha256
- `grandfathered-artifact-byte-stable-513d06d` — grandfathered artifact lane-evidence/release-tester/api-evidence/runs-branch-page2.json byte-matches immutable sha256
- `grandfathered-artifact-byte-stable-0cbe79b` — grandfathered artifact lane-evidence/release-tester/api-evidence/runs-branch-page1.json byte-matches immutable sha256
- `grandfathered-artifact-byte-stable-0ac0064` — grandfathered artifact lane-evidence/release-tester/api-evidence/runs-global-page1-chain-input.json byte-matches immutable sha256
- `batch-matrix-gmr3-v1-withdrawn-v2-published` — GM-R3 matrix v1 is explicitly withdrawn; v2 replaces partial dataflow with broader prohibition-based hardening and closes the shorthand-alias hole pre-review
- `batch-matrix-gmr3-v3-whitelist-redesign-published` — GM-R3 matrix v3 replaces shape-blacklisting with whitelist-construction semantics and implementer positive controls for all eight v2 zero-finding probes
- `batch-validation-chain-mechanically-composable` — CI Doctor non-authoritative composition probe chained seven validation-critical patches cleanly with typecheck PASS and no mechanical conflict
- `batch-manifest-candidate-published` — Noe published a validation-repair batch manifest candidate with inclusion order, exact hashes, dependency gates, scope-cut decisions, and assembly controls for CTO ratification
- `batch-gatec-hash-only-second-independent-pass` — Gate-C hash-only candidate now carries QA second independent mechanical/semantic replay PASS on exact canonical patch bytes
- `batch-migration-eol-v1-blocker-addressed-by-v2` — migration EOL v1 semantic-control blocker has an amended v2 candidate claiming multiline execution-byte, lone-CR/mixed-ending, and cross-surface parity controls
- `batch-migration-eol-v2-independent-db-replay-pass` — QA independently replayed exact migration-EOL v2 bytes with 16/16 DB-backed migration-runner tests, 36/36 focused sync/traceability tests, canonical 244-migration manifest validation, and scratch side-effect refusal probes
- `batch-migration-eol-v2-patch-review-complete` — migration-EOL v2 now has independent QA DB-backed replay PASS plus code-health semantic/mechanical PASS on exact bytes; remaining gate is composed-batch assembly/dual-PASS execution rather than patch deficiency
- `batch-settlement-overlap-technical-pass-registered` — settlement-overlap isolation repair is registered in batch canon and has Pluto technical PASS for the exact patch

## Scan limits

- Scans bind to committed `origin/main` and `origin/devin/phase11-ancillary-election-consent` refs, not uncommitted shared-worktree dirt.
- Historical adjudicated items are tracked as such rather than re-escalated as new: main duplicate 0136/static manifest are accepted pre-convergence transient state; #140 collapse shape is CTO-adjudicated; z-paired legacy migrations are not exact numeric-token collisions.
- Financial scanning is a targeted ratchet for adjudicated escrow/PF shapes plus the known G2 sequence-allocation residual, not a complete MC-02 implementation.
- Validation-evidence scanning is a tripwire for known forbidden/pass-vacuity shapes and currently open certification-boundary defects; it does not prove semantic correctness of scanner implementations.
