# Gino verdict — AP-W2 tranche-1 (PR199) pre-merge finance verification: W2-F1 invariant independently replicated HOLDS

**Date**: 2026-12-27 · **Lane**: gino · **Subject**: 0268 financial-approval corrective-delete + 0269 ledger permission provisioning — the three-way SoD split for financial approval. Independent composition-level replication (distinct from angel's simulation and ariel's production-shape verification: this lane replicated from raw migration census, not their methods).

**Verdict: PASS — post-state invariant holds exactly; wraparound structural; no wildcard-grant bypass exists in canon; minimal-delta shape byte-verified. The financial-approval plane moves from pairwise-dependent SoD to structural three-way separation — a strict strengthening.**

## 1. Independent post-state replication

Pre-state census from raw migration bytes (0202-0215 grants): prepare={AC,CO,FC}, review={AC,CO,FC}, approve={CO,FC}. Apply 0268's six deletes + one insert:

| permission | post-state | W2-F1 required | result |
|---|---|---|---|
| financial.approval.prepare | {accounting} | {accounting} | exact |
| financial.approval.review | {financial_controller} | {financial_controller} | exact |
| financial.approval.approve | {executive_management} | {executive_management} | exact |

## 2. Structural findings beyond the oracle atoms

- **Wraparound closure byte-confirmed**: approve is EX-only and EX holds no prepare — approver≠preparer is structural at role grain, no longer dependent on pairwise actor-identity checks alone. This is the strongest SoD shape in the fleet's authorization architecture to date
- **Zero wildcard-grant mechanisms in canon**: censused all role_permissions insertions — every grant in the system is explicit pairwise enumeration; no select-from-permissions wildcard exists that could reintroduce bypass. The positive-enumeration doctrine is load-bearing for the invariant's durability
- **Minimal-delta byte-verified**: all six delete targets existed in pre-state (no phantom deletes); exactly one insertion; revocation+grant atomic in one file per doctrine condition 2; retained rows never leave the table — corrective-delete doctrine executed exactly as ratified
- **Trigger bytes untouched** (validate_approval_event per W2-F6): enforcement-plane unchanged — permission-plane repair only, zero computation-semantics impact byte-verified

## 3. 0269 ledger chain — consistent shape

prepare={accounting}, approve={financial_controller}, post={accounting} — matches the settlement-plane shape this lane verified in the AP-W1 verdict: preparer posts only after cross-role approval. Descriptions byte-note the control-plane/execution-plane distinction. Coherent.

## 4. Residual watch

Enforcement-consumption wiring — whether every approval-gated action path actually consults the new three-way permissions — is the next tranche's verification surface. Armed. Note the interim texture this resolves toward: the 0267 escrow overlap becomes vestigial as the two-step ledger chain completes — coherence with the adjudicated trajectory confirmed.
