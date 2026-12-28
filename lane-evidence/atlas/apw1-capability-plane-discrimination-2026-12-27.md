# ATLAS — W1 capability-plane discrimination: control rendering matches enumeration exactly inside opened surfaces
date: 2026-12-27 | seat: atlas | depth layer: below gate verification — per-role control visibility within the same surface

## Measurements (escrow-reserves, three principals, genuine sessions at migonly)
| principal | forms rendered | capability controls visible |
|---|---|---|
| executive_management (escrow.read only) | **0** | none — pure read plane; zero write controls rendered |
| accounting (post_draft+reconcile+verify_interest) | 3 | Record rate, Calculate interest, Reconcile principal and interest |
| financial_controller (post_draft[0267]+approve_disbursement+reconcile+verify_interest) | 3 | same three — see texture |

## Verifications
1. **Read-only enumeration is capability-exact**: exec renders zero forms — the read grant produces a genuinely read-only rendered plane, no write-control leakage. Enumeration-to-capability mapping exact at the deepest rendered layer.
2. **D4 interim amendment behaviorally confirmed**: Calculate interest visible to BOTH accounting and FC — the 0267 post_draft extension executing as designed in rendered capability (H2's interim discharge visible at control plane).
3. Row-conditional controls invisible at migonly: approve_disbursement-gated pay/refund forms render per-transaction-row and migonly has zero escrow accounts — capability verification of the disbursement axis remains blocked on DP-adjacent data fixtures, registered not claimed.

## Method note for wave verification doctrine
Control-plane extraction (forms+buttons per role) costs nothing beyond the session already established for gate probes. Per-wave verification should always capture both layers: gate open/closed AND capability-control enumeration. A wave that opens a gate but mis-renders controls (over-grant visible or under-grant missing) is invisible to gate-only verification — the layers discriminate different failure species.
