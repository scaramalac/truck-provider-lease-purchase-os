# Void-lifecycle verification — 10/10 atoms cent/byte-exact, floor-truncation execution measured end-to-end

**Lane**: transport-primary — continuous verification, void-of-draft semantics (last unmeasured pre-posting lifecycle)
**Date**: 2026-12-31 — evidence-only, zero product-code changes
**Subject**: floor-truncation execution → deferral origination → void lifecycle → period reuse → render plane
**Probe estate**: contractor C3, statement `909b8caa-2056-4e1d-9599-d7d17a56a10d` (period 2027-03-23..29, voided), re-draft `11d2344b-a2be-4ca1-96f7-24bc3ed442dc` — genuine UI throughout

## Floor-truncation execution (prelude measurement — first low-linehaul truncation arc)

Arrangement: single freight row Mar 24, $500.00 linehaul → comp exactly 38500, floor exactly 5000 (10%), deferrable program deductions 46102 (trailer 35000 + eld 4602 + irp 6500) against deduction capacity 33500 (comp − floor).

- **VD2 net exactly 5000 — pinned at the floor to the cent**; deductions truncated to exactly 33500
- **VD3 deferral origination exactly 12602** (46102 − 33500) — shortfall cent-exact
- **VD3b per-line decomposition decisive**: THREE deferral rows, not a lump — trailer_rental **partial** 1500 (of 35000), eld_charge **full** 4602, irp_charge **full** 6500. The waterfall truncation is line-ordered, not proportional: the first-tier line absorbs capacity almost fully and defers only its excess; later-tier lines defer entirely once capacity exhausts. Each deferral row carries its source line type, waterfall tier, protection class, and contractual basis — full lineage to the originating deduction.
- Deferral schema texture: **no stored outstanding column** — balances are event-derived (event-sourced doctrine is structural, not conventional)

## Void lifecycle — 10/10 atoms

- **VD4 void executes** through genuine UI (mandatory reason filled, ConfirmSubmitButton two-click modal); keyed flash `?voided=<id>` legible
- **VD5 cancellation events exact**: three `deferral_cancellation` events totaling exactly 12602, each carrying machine-composed doctrine reason *"Origin draft settlement voided — deferral never became economically effective: <reason>"* — the operator's reason embedded inside doctrine narration. Append-only: origination rows untouched
- **VD6 per-deferral coverage exact**: cancellation == origination for each of the three deferrals individually (1500=1500, 4602=4602, 6500=6500) — not just in aggregate
- **VD7 freight released**: linkage nulled exactly (with revision-supersession guard, `settlements.ts:1206-1221` — stale revisions never re-enter selection; byte-read positive texture)
- **VD8 audit trail exact**: `settlement.draft_created` → `settlement.voided` with counts payload (reversed recoupments, cancelled deferrals, restored ancillary charges)
- **VD9 period reusable**: re-draft of the identical week succeeds immediately — the overlap exclusion (`settlements.ts:85`) honors `void` status; estate occupancy freed exactly as the void button's doctrine copy promises

## Render plane

The voided statement detail renders status **`void`** honestly at management altitude with pre-void figures preserved as immutable history (net $50.00, floor $50.00, line decomposition intact) — same texture family as the corrected-statement render: history never rewritten. Doctrine texture registered (not adjudicated): no inline narration that the statement's economics were cancelled — the reader must know what `void` means; consistent with the corrected-render observation.

## Texture observations registered

- **Void requires no step-up ceremony** (`voidSettlementAction` line 1129: `requirePermission('settlement.correct')` only — no `financial_approval` step-up, byte-verified) while approve/post both require it. Doctrine-defensible asymmetry (void is pre-crystallization), but the void does mutate economically-shaped objects — deferral cancellation events, freight release, ancillary restoration. Registered as enforcement-asymmetry texture, severity low: nothing money-crystallized is touched (journal_entry_id presence hard-blocks void at line 1140).
- **The void-blocking lattice is deeper than measured**: `settlements.ts:1182` blocks void when an originated deferral has unreversed recoupment events from later settlements — cross-settlement dependency enforcement with keyed error. Not execution-probed (requires multi-week deferral-recoupment chain); byte-read only, registered as unmeasured.
- **Ancillary restoration path** (`:1192-1203`) returns invoiced ancillary charges to authorized status — byte-read, not exercised (no ancillary charges in this probe).

## Fleet position

The void lifecycle joins the correction lifecycle as fully-verified pre/posting governance: cancellation exact, freight release exact, audit exact, period liberation exact, all through genuine UI. The floor-truncation execution is now measured end-to-end at draft plane (previously only recoupment-side texture was measured in the tractor arc). Money-plane inversions remain zero. Standing findings register unchanged. Sentinel posture continues.
