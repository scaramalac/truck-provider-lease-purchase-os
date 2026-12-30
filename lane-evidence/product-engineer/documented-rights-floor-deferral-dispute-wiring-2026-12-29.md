# Documented-rights repair — floor-deferral dispute initiation wiring (product-engineer, 2026-12-29)

CTO directive 2026-12-29 (documented-rights-violation-repair, queue-jump ratified): the
floor-deferral dispute species was machinery-complete with zero invocation paths — depth-1
constructive suppression, protected-party population. Repair ownership: product-engineer.
**Wiring-only, machinery byte-preserved — verified, not asserted.**

## The write gate proved THREE-layered at verification time

The census's "zero invocation paths in app/" was only the shallowest layer. Byte-decisive
verification sequence:

1. **App plane**: no surface invoked either dispute action — even the management transition
   action was wired nowhere (independently confirmed by grep census before editing).
2. **Row security**: the dispute-events with-check admitted only system/management inserts —
   no contractor-context insertion was possible regardless of app wiring.
3. **Privilege registry** (deepest): `runtime_table_privilege_policy` encoded the contractor
   class as **read_only** — the grant-alignment machinery revoked table writes before either
   other layer was reached. The suppression was architecturally complete at three independent
   layers; repair required precision-opening each, never bypassing any.

## Repair shape (migration 0289 + surface/action wiring)

**0289_floor_deferral_dispute_contractor_initiation.sql** (insertion-only):
- New insert policy: contractor-context rows only when `dispute_status='disputed_frozen' AND
  determination_outcome is null AND contractor_id=app_current_contractor_id()` — initiation-only,
  own-deferral-only. Final determination remains exclusively management/system at the database plane.
- Registry reclassification read_only → append_only for the contractor class: the table's own
  doctrine is append-only immutable lifecycle evidence; append_only grants select+insert with
  update/delete still revoked — byte-identical immutability, insertion-shape precision enforced
  above it by row security. **Nothing in the lifecycle enforcement machinery is touched** —
  the migration carries no trigger/function/table alteration (pinned by census atom).

**Contractor portal** (`app/portal/settlements/[id]` — the protected population's own surface):
- `initiateFloorDeferralDisputeAction` — contractor-scoped (`requireContractorContext`), own-deferral
  validation uniform across missing/cross-identity (no existence oracle), honest state-driven
  narration branches (pending / already-determined / not-found never laundered into success),
  enforcement refusals routed through `redirectOnEnforcementError` with contractor actor context —
  **the crash-channel species is not reproduced** (trigger refusals convert to server-verified
  flash narration; verified P0001 is the refusal genus).
- Surface: dispute initiation forms per not-disputed deferral, occurrence-honest refusal floor
  plus keyed copy for own-data validation keys, server-verified success rendering (param
  fabrication yields nothing), enforcement flash consumption.
- **Crash-texture repair caught by the atoms**: blank-reason submission initially threw
  application-level (requiredString) — converted to keyed refusal narration before landing.

**Management plane** (`/settlements/[id]` — secondary per directive): dispute event visibility,
freeze-recording and final-determination forms wired to the pre-existing transition action
(itself previously unwired anywhere — the suppression was total, not contractor-selective);
optional return-path passthrough strictly shape-validated (no open redirect); success redirect
carries the deferral reference for server-verified rendering.

## Verification — all atoms green

| atom | result |
|---|---|
| Portal-plane initiation end-to-end (governed action invoked as the surface invokes it) | event lands in machinery, derived status moves to frozen, redirect server-verifiable — PASS |
| Audit plane discharge | audit_events row with actor_type='contractor' — the empty-table ambiguity rule discharged — PASS |
| Idempotency | repeat initiation: one event, same redirect — PASS |
| Cross-identity refusal | uniform not-found, zero written — PASS |
| Blank-reason refusal | keyed narration, zero written — PASS |
| Terminal-state honesty | already-determined narrates terminal, never success-shaped — PASS |
| DB-plane positive | contractor-role insert succeeds, derived lifecycle moves — PASS |
| DB-plane precision | contractor self-determination refused; cross-identity refused — PASS |
| Non-regression | management initiation + determination byte-intact — PASS |
| Machinery byte-identical | settlement-floor-lifecycle-repair-db 14/14, lifecycle-actions 16/16, waterfall-db 3/3 — re-pass |
| Crash-channel never | re-freeze refusal is P0001 — the exact genus redirectOnEnforcementError converts — PASS |
| Census re-verification | zero → ≥1 protected-population invocation path, byte-cited; both actions wired — 9/9 PASS |

**Disclosure on the lifecycle-actions re-pass**: 5 atoms pinned the old success-redirect literal
`?dispute-transition=recorded`. The repair deliberately evolved the redirect to carry the
deferral reference (server-verified rendering doctrine, matching the estate's echo-conversion
wave). Expectations updated to the strictly-stronger id-carrying pin
(`?dispute-transition=${deferralId}` — the tests know the exact id). Lifecycle/event-semantics
atoms are byte-identical re-passed; only the wiring-texture expectation evolved, disclosed here.

## Scope discipline

- Floor-deferral species only, per directive — no other dispute species touched.
- Enforcement machinery: trigger validation, terminality, freeze walls, restoration derivation,
  RLS using-clauses, audit chain — byte-preserved (census-pinned).
- No weakening: resolution remains management/system-exclusive at TWO independent layers
  (policy shape + lifecycle trigger); contractor insertion precision is initiation-only.

## Stacked-PR note

The wiring consumes PR205's refusal-narration machinery (RefusalBanner, enforcement flash
transport). The PR is stacked on devin/refusal-narration-legibility; retargets to integration
when PR205 merges. PR number and branch recorded at push time below.

**PR206**: https://github.com/scaramalac/truck-provider-lease-purchase-os/pull/206 —
branch devin/floor-deferral-dispute-wiring, stacked on devin/refusal-narration-legibility
(PR205), retargets to integration on PR205 merge.
