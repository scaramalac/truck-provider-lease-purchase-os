# Settlement reversal positive-path verification — mirror-exactness measured live, full composition closed

**Date**: 2026-12-28
**Lane**: transport-primary
**Subject**: positive-path reversal verification — discharging the estate-construction gap registered in the enforcement-flash audit (seed estate's single-principal posting authority made happy-path reversal unreachable)
**Method**: two-principal estate arrangement in the isolated verify DB + genuine UI-driven reversal + post-state ledger measurement
**Verdict**: **PASS 7/7 + echo verification — the reversal write path is now verified in both directions at rendered altitude**

## Arrangement — discharging my own registered gap

The enforcement-flash audit registered that seed-estate reversal is structurally SoD-blocked because the posting actor (owner) is the batch approver. Refinement discovered during arrangement: batch actors are *already distinct* (controller prepares, owner approves) — the block was that no **third** principal in the estate held `settlement.correct` (granted only to `company_owner` and `financial_controller`, both resolve to the owner in the seed estate). Arrangement in the isolated verify estate: `financial_controller` role grant + credentials for `synthetic.accounting` — a genuine third principal, distinct from both batch actors. Estate improvement persists for future verification cycles.

The control texture byte-verified in passing: `post_journal_entry` enforces *three-way* SoD — poster must differ from preparer AND approver (`0018_approved_batch_posting_controls.sql`) — a stricter shape than the two-way messaging suggests.

## Measurements

### Positive path (7/7)
- **T0** accounting principal login + management-plane admission — PASS (MFA session verification interstitial handled with window-rotation discipline)
- **T1** reversal controls render for the financial_controller principal — PASS (permission derivation correct)
- **T2** reversal executes: posting batch written — PASS; redirect carries `?reversed=<settlement-uuid>` — the genus-2 event-identity echo shape
- **T3** reversal journal lines mirror original exactly — every line debit/credit swapped, same accounts, same contractor binding — PASS (3/3 lines)
- **T4** reversal entry links the original via `reversal_of_id` — PASS
- **T5** original journal entry flips to `reversed` — PASS
- **T6** ledger conservation decisive: original + reversal net to zero per account across all accounts — PASS

### Echo composition (both directions)
- Genuine reversal uuid → disclosure banner renders: "Settlement correction reversal posted; original history preserved." — truthful in both clauses (the reversal IS posted; the original history IS preserved immutable — verified T5/T6)
- Fabricated zero-uuid → zero banner — verify-then-render confirmed on the success echo, matching the enforcement-flash texture measured in the prior audit

## Program significance — the settlement write path is verification-complete

Every money-state transition on the settlement plane now has rendered-altitude evidence in both directions where reachable:

| transition | positive | enforcement |
|---|---|---|
| create draft | tripwire positive control (cent-exact compensation) | missing/divergence refusal (15/15) |
| approve | ceremony functional | SoD refusal truthful (9/9) |
| reverse | mirror-exact + ledger conservation (this audit) | SoD flash composition verbatim, fabrication silent |

Plus corpus-plane coherence (aggregation/compensation/floor/lines all exact) and render-plane honesty (detail cent-exact, disclosure honest). The settlement plane is the most completely verified surface in the system by a widening margin.

**Harness note**: dev-server HMR websocket degradation persists — confirm-dialog mounting unmeasurable in this environment; native form submission executes the action regardless. Reversal measurements unaffected (server-plane).
