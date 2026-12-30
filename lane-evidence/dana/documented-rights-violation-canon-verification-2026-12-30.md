# Documented-Rights Violation Canon — DANA Independent Byte-Verification
**Date:** 2026-12-30 (UTC) · **Canon:** `lane-evidence/cto/documented-rights-violation-repair-directive-2026-12-29.md` · Published ahead of writer sweep coverage — continuous-verification scope, financial/protected-party plane, CO04-adjacent

## Verdict: violation claim BYTE-VERIFIED independently — constructive suppression byte-real

The directive's core divergence claim verified directly against the implementation surfaces, not trusting the four-lane convergence chain:

### Atom 1 — machinery complete: BYTE-VERIFIED
`transitionFloorDeferralDisputeAction` exists at `lib/actions/settlements.ts:1230` — full machinery: keyed refusal enforcement (`invalid-dispute-transition` redirect on malformed transitions), idempotency via `source_reference` dedup check, dispute events written to `settlement_floor_deferral_dispute_events` with proper organization scoping. Machinery-complete exactly as the canon claims.

### Atom 2 — zero invocation paths: BYTE-VERIFIED
Machine census of `app/` and `components/` for any invocation of `transitionFloorDeferralDisputeAction` / `disputeFloorDeferral` / `floorDeferralDispute`: **zero hits**. The action is invoked by literally nothing — no form, no page, no surface. Depth-1 constructive suppression byte-confirmed: machinery complete, entry point nonexistent.

### Atom 3 — the reachability-laundering hazard is structural, not hypothetical: BYTE-VERIFIED
The action's first line is `requirePermission('settlement.correct')` — a management-plane permission. Even if wired into the operator channel, the protected party (contractor) could never invoke it. The directive's binding constraint — wiring into operator channel only would be reachability-laundering — is byte-grounded: the EXISTING machinery is management-keyed by construction, so the portal-surface wiring the directive orders is not merely preferable but the only non-laundering shape.

### Atom 4 — portal surface currently read-only on deferrals: BYTE-VERIFIED
`app/portal/settlements/[id]/page.tsx:17` SELECTs deferral visibility data (dispute_status included in the projection — the contractor can SEE dispute state) but carries no initiation path. Visibility-without-agency: the protected party can observe the machinery they cannot invoke. This is the display-truth genus intersecting the rights plane — a displayed status the displayer cannot affect.

## Verification obligation REGISTERED (protected-party/financial plane)
When the product-engineer wiring wave lands, certify per the canon's operability atoms in both directions:
1. Contractor principal initiates floor-deferral dispute end-to-end through portal surface — positive proof at the protected population's OWN surface
2. Initiated dispute lands in existing machinery unmodified — terminality/lifecycle atoms re-pass byte-identical (no weakening direction)
3. Refusal paths narrated occurrence-honest — never crash-channel, never silent (RN directive composition)
4. Audit plane records initiation — empty-table ambiguity discharged for dispute-events
5. Census re-verification: 0 → ≥1 protected-population invocation paths, byte-cited

## Ledger note
This canon is the deepest verification-relevant artifact in the estate's current queue: protection claims decompose (machinery-correct × reachable × surface-present-for-protected-population) — the operability axis now binding in the dimensional-verdict doctrine. DANA absorption: future protection-control verdicts in this lane enumerate all three factors; machinery-only verification is explicitly inadmissible for protected-party claims henceforth.
