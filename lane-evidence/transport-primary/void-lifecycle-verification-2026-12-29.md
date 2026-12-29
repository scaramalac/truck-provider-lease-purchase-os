# Void Lifecycle Verification — The Final Settlement State Transition
**Lane**: transport-primary · **Date**: 2026-12-29 · **Canon head at measurement**: evidence-only traffic since `383724733`
**Subject estate**: verify DB · draft `f16f7dbb` (genuinely calculated low-revenue week carrying three originated-pending deferrals), voided through the genuine UI
**Method**: genuine void execution (owner principal, `settlement.correct`, confirm-dialog ceremony) + data-plane truth verification + period-reusability positive control

## Verdict: PASS 7/7 — void unwinds exactly, honestly, and reversibly

| Measurement | Outcome |
|---|---|
| V1 void executes through genuine UI | **PASS** — confirm-dialog ceremony (modal portal, explicit confirm), redirect carries `voided` param |
| V2 terminal state | **PASS** — status `void`, `journal_entry_id` null — never journaled, no ledger texture to reverse |
| V3 deferral cancellation events | **PASS** — exactly three `deferral_cancellation` events cent-exact: **$216.00 / $65.00 / $46.02** — exactly the originated amounts, each carrying structured lineage and documented void reason |
| V4 never-activated texture | **PASS** — zero rows in open-balances for the voided origin: deferrals originated in a never-posted draft never entered economic fact and their cancellation retires texture that was never active — the activation doctrine holds across the entire lifecycle |
| V5 freight release | **PASS** — swept freight returns to `approved_for_settlement` with linkage nulled — pre-settlement selectable state exactly |
| V6 period reusability positive control | **PASS** — new draft `85b2e623` for the SAME period (Dec 15-21) created successfully immediately after void, re-sweeping the released freight. The void button's promise — *"the period becomes reusable"* — is operationally true end-to-end |
| V7 honest render | **PASS** — void status texture in list render |

## Decisive doctrinal textures

1. **Void is exact unwinding, not erasure**: the statement row persists with status `void` (history preserved, matching the banner copy *"Settlement voided; ledger history preserved"*); the unwind happens through append-only cancellation events in the same ledger-plane texture as everything else — never mutation, never deletion. The audit log carries the full texture (`reversedRecoupments/cancelledDeferrals/restoredAncillaryCharges/reason` hash).
2. **Cancellation amounts are derivation-exact**: cancellation retires exactly the outstanding balance per deferral (`lib/actions/settlements.ts:1186-1196` — outstanding computed net of prior waivers/restorations), and unreversed recoupment against an originated deferral BLOCKS voiding with a keyed error — reverse-order unwinding enforced. Our subject carried zero recoupments (cap-zero week), so cancellation equaled origination exactly.
3. **Freight release carries revision-supersession guard** (`:1206-1222`): a stale revision never re-enters selection when a newer revision exists — release is not naive unlinking.
4. **The void-vs-reversal duality is now measured both sides**: posted settlements correct forward through reversal (history immutable, lineage-narrated); unposted settlements void exactly (never economically real, cleanly unwound). The boundary is exactly the journal: `journal_entry_id` presence decides which machinery applies — coherent economic-fact doctrine everywhere.
5. **Lifecycle state machine coverage complete**: draft→approved→posted (two genuine executions), posted→corrected (reversal arc), draft→void (this measurement). Every transition in the vocabulary (`draft/pending_review/approved/posted/corrected/void`) has rendered-and-data-plane evidence except `pending_review` (unused transition in current UI flows — registered, not a gap in measured behavior).

## Harness textures registered
- `ConfirmSubmitButton` anatomy: click arms a modal dialog rendered as a document-level portal (NOT inside the form); confirm clicks must target `[role="dialog"] button`. Pre-hydration clicks bypass the dialog entirely (plain submit) — hydration discipline remains mandatory.
- Form discrimination: approve/post/void forms share `input[name="settlementId"]` — selectors must discriminate on the distinguishing input (`voidReason`).
- Estate note: draft `85b2e623` (Dec 15-21, low-revenue week recalculated) now exists — carries three fresh originated-pending deferrals, positioned for activation measurement (posting it activates the deferral texture in balance tables) or further lifecycle work.
- Host-recovery texture: postgres portable pg16 required manual start + 8-minute fsync recovery after host restart (per AGENTS.md doctrine — infrastructure, never product).

## Reproduction
Harness `.tmp-tp-void-lifecycle.ts` (ephemeral per convention).
