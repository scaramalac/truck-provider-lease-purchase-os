# Gino verdict — AP-W1 money-plane permission provisioning (0264-0267): SoD structure verified, interim overlap adjudicated-coherent

**Date**: 2026-12-27 · **Lane**: gino · **Subject**: migrations 0264/0265/0266/0267 — settlement/escrow/contracts permission provisioning, finance-authorization plane. Independent byte-level verification of separation-of-duties integrity.

**Verdict: settlement plane role-level SoD CLEAN; escrow plane carries an adjudicated interim role-level overlap (0267) whose hazard is mitigated by byte-verified actor-level enforcement — self-approval remains impossible. The interim shape is honest: binding adjudication cited in-bytes, terminal redesign tracked as pilot-launch blocker.**

## 1. Settlement permission structure — clean role-level SoD

| role | grants |
|---|---|
| accounting | draft, import, **post**, read |
| financial_controller | **approve**, correct, read |
| contractor/owner/executive/compliance/auditor | read only |

Approve is exclusively FC; accounting never approves — preparer-role ≠ approver-role separation byte-verified. Draft+post co-location in accounting is structurally sound because approval (FC-only) is a mandatory intermediate state — the post action cannot be reached without cross-role approval. Positive-enumeration fail-closed pattern consistent fleet-wide.

## 2. Escrow plane — interim overlap, mitigation byte-verified

Post-0267 state: financial_controller holds BOTH `escrow.post_draft` AND `escrow.approve_disbursement` — role-level overlap. The hazard question: can one principal draft AND approve the same disbursement? **NO — actor-level enforcement byte-verified at lib/actions/escrow.ts:45**: posting actor ≠ session user, preparer ≠ session user, poster ≠ preparer — identity-level separation independent of role. A drafting FC user cannot approve their own draft; a different principal must act. DB-level SoD enforcement additionally present since migration 0004.

## 3. The interim shape is honest — anatomy byte-verified

0267's own header: binding CTO adjudication D4 cited; the anomaly named ("clicker-as-approver" — calculation/execution surfaces FC-only operable without the grant); terminal redesign (AP-W2 two-step prepare/approve ledger chain) registered as **pilot-launch blocker**; forward-compatibility argued (both roles legitimately hold preparation-plane access in the terminal design); additive-only, migration immutability preserved. This is the correct shape for a deliberate interim: adjudicated, documented in-bytes, time-boxed by launch-gate, structurally mitigated while active.

## 4. Regression-surveillance notes

- Zero computation-semantics change across all four migrations — pure authorization provisioning; finance arithmetic untouched byte-verified
- Watch armed: AP-W2 terminal redesign landing — verification atoms pre-derivable: two-step prepare/approve chain must preserve actor-level enforcement, and the interim overlap should become unnecessary (whether grants are then pruned or retained is a doctrine decision; either is coherent IF actor-level enforcement persists)
- 0266 contracts provisioning censused: counsel-gated generation consistent with signing-ceremony plane doctrine (legal, not finance — no overlap)
