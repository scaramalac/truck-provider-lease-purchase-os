# Anomaly Watcher scan heartbeat

Generated: 2026-12-17T09:25:26.537Z
Integration: `b7da6768f89ae582d662372112b5e602410bb419`
Main: `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`
Freeze ruling commit: `5faea294c3946675b6d83ae34d0d99ba0eeac5d4`

## Active / tracked findings

- **HIGH** `AW-MIG-MAIN-DUP-0136` — main retains the adjudicated duplicate-0136 collision until convergence — status `tracked-accepted-transient`; owner: migration steward / CTO
- **HIGH** `AW-MIG-MAIN-STALE-STATIC-MANIFEST` — main migration manifest/test expectation does not exactly reconcile to db/migrations — status `tracked-accepted-transient`; owner: CI Doctor / migration steward
- **HIGH** `AW-MIG-MAIN-INTEGRATION-CONTENT-DIVERGENCE` — main/integration migration blob drift exactly matches the steward-adjudicated pre-convergence shape; canon byte-exact migration content must win wholesale — status `tracked-convergence-blocker`; owner: migration steward / convergence owner
- **CRITICAL** `AW-FREEZE-VALIDATION-UNADJUDICATED-0d4e370` — post-forward-rule validation-infrastructure commit 0d4e370 lacks pre-landing PASS; hard-freeze batch adjudication required — status `active`; owner: CTO / independent reviewer
- **CRITICAL** `AW-FREEZE-VALIDATION-UNADJUDICATED-6c00fa1` — post-forward-rule validation-infrastructure commit 6c00fa1 lacks pre-landing PASS; hard-freeze batch adjudication required — status `active`; owner: CTO / independent reviewer
- **MEDIUM** `AW-EVIDENCE-PRODUCT-COMMIT-BOUNDARY-59150cb` — product commit 59150cb also carries non-harness lane-evidence artifacts — status `tracked-provenance-review`; owner: CTO / evidence-lane operators
- **CRITICAL** `AW-FREEZE-PRODUCT-59150cb` — post-freeze commit 59150cb touches frozen product surfaces — status `active`; owner: CTO
- **CRITICAL** `AW-FREEZE-VALIDATION-UNADJUDICATED-7c19d36` — post-forward-rule validation-infrastructure commit 7c19d36 lacks pre-landing PASS; hard-freeze batch adjudication required — status `active`; owner: CTO / independent reviewer
- **CRITICAL** `AW-FREEZE-VALIDATION-UNADJUDICATED-de97367` — post-forward-rule validation-infrastructure commit de97367 lacks pre-landing PASS; hard-freeze batch adjudication required — status `active`; owner: CTO / independent reviewer
- **CRITICAL** `AW-FREEZE-VALIDATION-UNADJUDICATED-7bf995b` — post-forward-rule validation-infrastructure commit 7bf995b lacks pre-landing PASS; hard-freeze batch adjudication required — status `active`; owner: CTO / independent reviewer
- **CRITICAL** `AW-FREEZE-VALIDATION-UNADJUDICATED-6a0de20` — post-forward-rule validation-infrastructure commit 6a0de20 lacks pre-landing PASS; hard-freeze batch adjudication required — status `active`; owner: CTO / independent reviewer
- **HIGH** `AW-FREEZE-VALIDATION-UNADJUDICATED-ee7e8cb` — post-freeze validation-infrastructure commit ee7e8cb lacks mechanical evidence of pre-landing PASS adjudication — status `active`; owner: CTO / independent reviewer
- **HIGH** `AW-FREEZE-VALIDATION-UNADJUDICATED-89553ec` — post-freeze validation-infrastructure commit 89553ec lacks mechanical evidence of pre-landing PASS adjudication — status `active`; owner: CTO / independent reviewer
- **MEDIUM** `AW-EVIDENCE-PRODUCT-COMMIT-BOUNDARY-177121a` — product commit 177121a also carries non-harness lane-evidence artifacts — status `tracked-provenance-review`; owner: CTO / evidence-lane operators
- **CRITICAL** `AW-FREEZE-PRODUCT-177121a` — post-freeze commit 177121a touches frozen product surfaces — status `active`; owner: CTO
- **HIGH** `AW-FREEZE-VALIDATION-UNADJUDICATED-5e92a32` — post-freeze validation-infrastructure commit 5e92a32 lacks mechanical evidence of pre-landing PASS adjudication — status `active`; owner: CTO / independent reviewer
- **MEDIUM** `AW-FREEZE-REPAIR-FORWARD-2d3f950` — post-freeze validation commit 2d3f950 is an adjudicated freeze breach held repair-forward — status `tracked-adjudicated-violation`; owner: Metric / Viktor / CTO
- **HIGH** `AW-FREEZE-VALIDATION-UNADJUDICATED-c56f912` — post-freeze validation-infrastructure commit c56f912 lacks mechanical evidence of pre-landing PASS adjudication — status `active`; owner: CTO / independent reviewer
- **MEDIUM** `AW-FREEZE-CONDITIONALLY-RATIFIED-1b2a6b1` — post-freeze validation commit 1b2a6b1 is conditionally ratified but remains a recorded procedure violation — status `tracked-adjudicated-violation`; owner: CTO / Release Tester
- **HIGH** `AW-FREEZE-UNRESOLVED-6ac16f7` — post-freeze validation commit 6ac16f7 still lacks explicit CTO freeze disposition — status `active`; owner: CTO / Release Tester
- **HIGH** `AW-FIN-G2-SETTLEMENT-ESCROW-SEQUENCE-RACE` — settlement-module escrow sequence allocation still lacks escrow_accounts FOR UPDATE locking — status `active`; owner: CTO adjudication / product-engineer post-freeze implementation
- **MEDIUM** `AW-MERGE-INTEGRATION-SYNC-VALIDATION-SIDE-EFFECT` — same-branch synchronization merges admit validation-infrastructure content into integration first-parent history — status `tracked-provenance-review`; owner: CTO / integration operator
- **HIGH** `AW-VALIDATION-EVBOUNDARY-SCANNER-OPEN` — product/evidence boundary scanner v13 failed independent pre-landing review; certification boundary remains open — status `tracked-active-repair`; owner: CI Doctor/Noe implementation; Pluto independent review
- **HIGH** `AW-VALIDATION-SE-R3-OPEN` — SE-R3 script-evidence packaging remains independently FAILed; atomic emission/run-identity/reproducibility closure is not established — status `tracked-active-repair`; owner: Atlas implementation; Pluto independent review
- **HIGH** `AW-VALIDATION-IVC-R9-R11-OPEN` — integrated-validation collector still has Pluto IVC-R9..R11 amendments after the R5..R8 repair — status `tracked-active-repair`; owner: Release Tester implementation; Pluto independent review
- **HIGH** `AW-VALIDATION-WITNESS-HOST-CREDENTIAL-DRIFT` — validation-witness narrow host/credential repair is PASS, but the landed artifact still lacks certification-grade containment and executable provenance — status `active`; owner: Metric / Viktor / CTO; Pluto independent artifact-legitimacy review
- **CRITICAL** `AW-EVIDENCE-GRANDFATHERED-GATEC-ARTIFACT-MUTATED` — grandfathered evidence artifact docs/evidence/gate-c-final-zero-count-scan.json differs from its immutable sha256 — status `active`; owner: CTO / Gate-C evidence stewardship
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
- `hard-freeze-no-post-enforcement-product-landings` — no commits after the hard-freeze propagation window touch absolutely frozen product/validation surfaces
- `financial-escrow-interest-i1` — payEscrowInterestAction retains escrow account lock before sequence allocation and idempotency-key source lineage
- `financial-protected-floor-exact-one` — final protected-floor posting integrity function enforces symmetric orphan and exactly-one active-event correspondence
- `financial-reconciliation-approval-gate` — settlement approval retains hard-block on open/exception reconciliation rows plus reasoned approved_exception disposition path
- `forbidden-no-skip-or-only` — no it/test/describe.skip or .only declarations found in scanned surfaces
- `forbidden-no-empty-chain-evidence` — no literal empty chainEvidence assignment found in scanned surfaces
- `forbidden-no-skip-if-missing` — only negative doctrine comments mention skip-if-missing; no active weakening pattern found
- `merge-shape-integration-postfreeze` — post-freeze integration first-parent merges are same-branch synchronization merges; side effects are classified and all non-merge surface commits are separately scanned
- `main-product-only-tree` — main tip contains no lane-evidence tree entries
- `merge-shape-main-no-duplicate-pr-numbers` — no duplicate PR merge numbers in main first-parent history
- `merge-shape-main-collapse-adjudicated` — main tip is the adjudicated #140 consolidation merge; historical #34/#35-40 irregularity remains documented rather than a new anomaly
- `validation-ivc-r5-r8-technical-closure-reproduced` — Pluto independently reproduces substantial technical closure of the four named IVC-R5..R8 residuals; certification remains blocked by newer R9..R11 amendments and other validation blockers
- `validation-collector-failclosed-doctrine-present` — integrated-validation collector/CLI retain explicit no-skip-if-missing fail-closed doctrine comments
- `validation-witness-narrow-host-credential-pass` — Viktor assigned verification records PASS for the narrow host-path/credential-fallback repair arc; broader artifact-legitimacy residuals are tracked separately
- `grandfathered-artifact-byte-stable-bff127d` — grandfathered artifact lane-evidence/avatar/scrub-scan-smoke/scrub-inventory-report.json byte-matches immutable sha256
- `grandfathered-artifact-byte-stable-4e5ea17` — grandfathered artifact lane-evidence/avatar/scrub-scan-smoke/scrub-inventory-report.md byte-matches immutable sha256
- `grandfathered-artifact-byte-stable-513d06d` — grandfathered artifact lane-evidence/release-tester/api-evidence/runs-branch-page2.json byte-matches immutable sha256
- `grandfathered-artifact-byte-stable-0cbe79b` — grandfathered artifact lane-evidence/release-tester/api-evidence/runs-branch-page1.json byte-matches immutable sha256
- `grandfathered-artifact-byte-stable-0ac0064` — grandfathered artifact lane-evidence/release-tester/api-evidence/runs-global-page1-chain-input.json byte-matches immutable sha256

## Scan limits

- Scans bind to committed `origin/main` and `origin/devin/phase11-ancillary-election-consent` refs, not uncommitted shared-worktree dirt.
- Historical adjudicated items are tracked as such rather than re-escalated as new: main duplicate 0136/static manifest are accepted pre-convergence transient state; #140 collapse shape is CTO-adjudicated; z-paired legacy migrations are not exact numeric-token collisions.
- Financial scanning is a targeted ratchet for adjudicated escrow/PF shapes plus the known G2 sequence-allocation residual, not a complete MC-02 implementation.
- Validation-evidence scanning is a tripwire for known forbidden/pass-vacuity shapes and currently open certification-boundary defects; it does not prove semantic correctness of scanner implementations.
