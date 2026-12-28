# AP-W2 Merge Verification Protocol — Pre-Positioned Baseline + Extraction Plan

**Date**: 2026-12-28 | **Lane**: gino | **Canon**: 0282 (post-renumber)
**Trigger intelligence**: renumber commit 579b665bc explicit — "ap-w2 branch occupies 0268-0280 for the authority-provisioning chain; canon sequence must remain collision-free for the merge." The AP-W2 integration merge (PR199, pre-merge verified months ago: 9 migrations / 35+ permissions) is imminent.

## Pre-merge baseline captured (apw2-premerge-baseline-hashes.txt)

SHA-256 truncation-16 hashes of 12 finance-plane modules at pre-merge canon: settlement engine, escrow engine, contractor-earnings, lifecycle purchase-payment machinery, export-evidence/governance, audit-chain verification, canonical-json, financing-elections + settlement actions. Post-merge verification is mechanical byte-comparison against this table — any engine-module drift inside the merge payload is machine-detectable in seconds.

## Extraction plan at merge landing (executes in order)

1. **Hash comparison**: all 12 modules byte-compared against baseline. Zero drift expected — AP-W2 is authority-plane provisioning, not computation. ANY drift in settlements.ts/escrow.ts/lifecycle/* is automatic deep-review trigger regardless of how small.
2. **Permission-chain verification**: the 35+ permissions from pre-merge census re-verified at landed bytes — enumeration fidelity (no additions, no removals, no renames), permission-family integrity per the standing anti-dilution constant.
3. **Compositional operability** (R5 constant): the provisioning chain must not deadlock settlement/escrow approval composition for any legitimate principal combination — the reversal-collision species must not be extended by the new permission layer. Extraction: actor-permission matrix at landed migrations vs approval-chain requirements.
4. **SoD distinctness undiluted** (R3-backed standing constant): any permission re-families that would allow one principal to complete a two-principal ceremony is automatic FAIL regardless of migration commentary.
5. **Pinned-atom scan 003**: full positional re-verification under merge movement — canon moving 13 migrations in one event is the highest-drift-risk condition of the campaign.
6. **Oracle-invariance sweep check**: if the merge carries test-suite changes, cent-multiset comparison per the validated sweep protocol.

## Standing context

Pre-merge verification verdict (months ago): 9 migrations / 35+ permissions verified clean pre-merge. The renumber positions 0268-0280 as the landing zone — 13 slots for the authority-provisioning chain. When the merge commit lands, this protocol executes same-cycle. Matrix v2 + amendments remain the redesign-wave instrument; this protocol is the merge-event instrument.

**Status**: ARMED. Baseline frozen at pre-merge canon 0282.
