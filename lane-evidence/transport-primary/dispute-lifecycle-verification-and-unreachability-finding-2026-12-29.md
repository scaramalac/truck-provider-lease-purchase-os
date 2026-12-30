# Deferral-Dispute Lifecycle: Enforcement Verification + Render-Plane Unreachability Finding
**Lane**: transport-primary · **Date**: 2026-12-29 · **Canon head at measurement**: post `a1a33718e` (CTO directives absorbed: SR-DP-1 adjudication, disk-hygiene)
**Subject**: the final precisely-registered unmeasured deferral-plane texture — dispute-lifecycle interaction with the recoupment sweep (`lib/actions/settlements.ts:224`)
**Method**: byte-census + data-plane derivation measurement + rollback trigger probes + both-altitude render measurement on the verify estate

## Verdict: enforcement machinery PASS 10/10 — but the lifecycle is unreachable through every rendered interface (finding registered)

### REGISTERED FINDING — the dispute-transition control has no rendered surface

**Byte-proof:**
- `transitionFloorDeferralDisputeAction` is fully implemented at `lib/actions/settlements.ts:1230-1285` — validation (`:1236-1240` outcome-mapping doctrine), idempotency (`:1248-1252`), event insertion (`:1254`), not-contractor-caused write-off with exact outstanding derivation (`:1260-1280`), audit (`:1284`)
- **Zero references anywhere in `app/` or `components/`** — grep census across `transitionFloorDeferralDispute|disputeStatus|disputeReason|disputeOutcome` returns exactly 0 in render code; the only non-test reference in the tree is the defining module itself
- The only invocation references in the entire codebase are unit tests (`tests/unit/settlement-floor-lifecycle-actions.test.ts:579,650,681,693`)
- `/disputes` exists but serves a different genus entirely — `contractor_disputes` general intake (`app/(authenticated)/disputes/page.tsx:1-9`), no floor-deferral texture
- The portal carries no dispute surface for the protected party at all
- Exactly one insertion path into `settlement_floor_deferral_dispute_events` exists in the system — the orphaned action (`lib/actions/settlements.ts:1254`)

**Impact reasoning (honest, both directions):**
- **Zero money-truth inversion**: nothing false is affirmed anywhere; absent disputes, the derivation correctly shows `not_disputed` and recoupment proceeds exactly as measured in prior cycles
- **The protection is unexercisable**: truth-in-leasing doctrine treats dispute submission as protected (`docs/PHASE10_REQUIREMENTS_TRACEABILITY.md:50` — "protected dispute submission" in adversarial-test texture). The freeze is the collection-pressure brake on deferral recoupment, and **no operator or protected party can ever engage it** — making the sweep exclusion (`:224`) and the trigger wall (0244) dead controls in production use, however correct their machinery
- **Severity: moderate doctrine gap.** The fix is render-plane wiring, not machinery — everything below the surface is verified correct (below). Reproduction: the census commands above against any canon tip

### Enforcement and derivation verification — PASS 10/10

Measured at data plane on the live verify estate (insertion SQL mirrors the action byte-exactly, honestly labeled — no UI-genuine path exists, which is the finding):

| Measurement | Outcome |
|---|---|
| D1 freeze derivation | **PASS** — `not_disputed` → `disputed_frozen` in open-balances view immediately (latest-event-wins derivation, 0244 doctrine) |
| D2 sweep exclusion | **PASS** — frozen deferral absent from the exact recoupment sweep query (`:217-224`); unfrozen `bbbbbbb1` present — exclusion is derivation-real |
| D3 trigger wall | **PASS** — recoupment insert against frozen deferral refused keyed: *"disputed protected-floor deferral amounts remain frozen and must not be collected"* (rollback probe, estate clean) — defense in depth: sweep exclusion at calculation + trigger refusal at write |
| D5 restoration anatomy | **PASS** — `finally_determined contractor_caused` leaves frozen state; balance byte-identical ($216.00 outstanding, zero recouped, zero waived) |
| D6 eligibility restoration | **PASS** — deferral re-enters the recoupment sweep exactly |
| D7 zero ledger effect | **PASS** — contractor-caused determination carries zero ledger events (no cancellation, no recoupment) — eligibility restoration is purely derivational, exactly as the code comments promise |
| D8 discrimination | **PASS** — unfrozen deferral no longer hits the freeze wall (hits only the lineage/shape checks) — the wall is dispute-state-specific, not trivially refusing everything |
| **D9 terminality discovery** | **PASS** — re-freeze after final determination refused: *"a finally determined protected-floor dispute is terminal"* — the dispute state machine's terminality is trigger-enforced, not just action-validated. Final means final |
| R4 estate restoration | **PASS** — post-measurement balances byte-identical to pre-measurement |

### Render-plane truth — PASS 3/3 (+ transitive chain registration)

- R5/R6/R7: both origin documents render `finally_determined` **verbatim** at management altitude, and the portal renders it verbatim to the protected party — the living-truth view faithfully carries dispute status (`components/settlement-statement.tsx:52` — `{row.dispute_status}` verbatim in the deferral table)
- **Transitive chain for the frozen-state byte**: correct derivation of `disputed_frozen` (D1, data plane) + verbatim render of whatever the derivation carries (R5-R7, render plane) compose to frozen-render truth. The direct frozen-render byte is unmeasurable in this estate — see consumed texture below — and is honestly registered as a thin remainder, not claimed

### Consumed-texture registration (honest estate accounting)

Measurement sequence consumed both estate deferrals' dispute state machines: freeze → restore cycles end in terminal `finally_determined contractor_caused` (D9 makes re-freeze impossible). Estate impact is benign by design: contractor-caused restoration preserves recoupment eligibility exactly (D6/D7 verified), so all future recoupment measurement texture is unaffected; the deferrals simply can never be re-disputed. Registered per residue doctrine. The first render measurement round additionally measured the wrong document (recouping rather than origin statement) before terminality consumed the texture — process error honestly registered; corrective canonized: verify which document carries the living row before measuring (origin statement, not recouping statement).

### Doctrinal textures proven for the first time

1. **Dispute state machine legality is trigger-enforced**: terminality of final determination holds at the database plane independent of the action's validation — defense in depth even for a control no UI can reach
2. **Restoration is purely derivational**: contractor-caused determination restores recoupment eligibility with zero ledger texture — the money plane is never touched by dispute adjudication except in the not-contractor-caused write-off path
3. **The write-off path** (`:1260-1280`) derives outstanding through the same net-reduction arithmetic already verified cent-exact in the void lifecycle — registered as covered-by-composition rather than re-measured

## Reproduction
Harnesses `.tmp-tp-dispute.ts`, `.tmp-tp-dispute-resume.ts`, `.tmp-tp-dispute-render2.ts`, `.tmp-tp-final-render.ts` — ephemeral per convention. Census reproduction: `grep -rn "transitionFloorDeferralDispute|disputeStatus|disputeReason|disputeOutcome" app components` → 0 rows.
