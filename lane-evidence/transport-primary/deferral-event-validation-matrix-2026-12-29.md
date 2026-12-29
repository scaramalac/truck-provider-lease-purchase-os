# Deferral-Event Validation Matrix — Runtime Verification
**Lane**: transport-primary · **Date**: 2026-12-29 · **Canon head at measurement**: evidence-only traffic since `383724733`
**Subject estate**: verify DB `lease_purchase_os_tp_verify`, deferral `bbbbbbb1-0000-4000-8000-000000000001` ($1,000, `not_disputed`, origin statement `8685871c` — genuinely posted through the UI lifecycle in the prior cycle), contractor Synthetic Contractor 1 LLC (`e94011c5`)
**Method**: transactional probes as `lpos_runtime_management` with correct actor context (`app.organization_id`); every probe executed inside a transaction and **rolled back** — estate byte-identical before/after (post-matrix census: 0 event rows)

## Verdict: PASS 7/7 — keyed refusals live, discrimination non-vacuous

| Probe | Expectation | Outcome | Refusal key |
|---|---|---|---|
| P3 wrong `contractor_id` | refuse | REFUSED | `protected-floor deferral event lineage mismatch` |
| P4 reversal without `reverses_event_id` | refuse | REFUSED | `protected-floor recoupment reversals require structured reverses_event_id lineage` |
| P5 recoupment in origin week (same-week) | refuse | REFUSED | `protected-floor deferral may be recouped only in a settlement week strictly later than its origin week` |
| **P6 correct-lineage waiver $100** | **accept** | **ACCEPTED** (rolled back) | — positive control |
| P7 waiver $1,500 exceeding original $1,000 balance | refuse | REFUSED | `protected-floor deferral events exceed the documented deferral balance` |
| P1 UPDATE on events | refuse | REFUSED | `permission denied for table` (privilege plane) |
| P2 DELETE on events | refuse | REFUSED | `permission denied for table` (privilege plane) |

## Decisive textures

1. **Discrimination is non-vacuous**: the P6 positive control proves a correct-lineage in-cap event is accepted by the same validation path that refuses P3/P4/P5/P7 — the matrix does not trivially refuse everything. Five distinct keyed refusal messages across five distinct violation classes: the enforcement discriminates *precisely*, matching the doctrine of the deferral-row validation matrix published earlier (`517a85f1f` era).
2. **Defense in depth at two independent planes**: UPDATE/DELETE are refused at the **privilege plane** (`permission denied` — runtime roles hold no UPDATE/DELETE grant on the events table) *before* the append-only trigger is even reachable. The trigger (`'protected-floor deferral events are append-only'`) is a second wall behind the first. Runtime actors cannot mutate event history even if the trigger were dropped.
3. **Temporal doctrine enforced at data plane**: recoupment is structurally impossible in the origin week itself (P5) — premature recoupment is not a UI rule but a database invariant.
4. **Over-collection impossible**: reduction events (waiver/recoupment/cancellation) netted against the documented deferral balance — a waiver exceeding the original amount is refused keyed (P7). The balance ceiling is machine-enforced, not application-convention.

## Terminal measurement-boundary registration — populated recoupment rendering

The **one remaining unmeasured render path** in the transport system is now precisely bounded: the recoupment-populated section of the settlement document (events rendered with `recouped` amounts in a later settlement). This measurement is **structurally unreachable by arrangement** in the current estate, through a chain of independent enforcement planes that each refuse the shortcut:

1. **Admission plane**: recoupment requires a settlement week strictly later than origin. The only contractor holding a deferral (Synthetic Contractor 1 LLC) has **zero unallocated approved freight** — corpus census: 2 freight rows total, both `settled`. `createSettlementDraftAction` would refuse `no-approved-freight`; no second settlement can exist for this contractor without fabricating freight rows — which the freight admission plane exists precisely to prevent.
2. **Event validation plane**: direct event insertion without the matching settlement line is refused (`must exactly match its settlement line`), and the line requires the settlement, which requires the freight.
3. Fabricating the whole chain (freight → settlement → lines → events) would manufacture exactly the texture these planes exist to prevent — the measurement would no longer be evidence about the product.

**Unblock path** (registered, not claimed): populated recoupment rendering becomes measurable when the estate naturally accretes a second settlement for a deferral-bearing contractor — either through a seeded corpus extension shipping in canon, or through a deliberate estate-construction epic driving genuine freight admission for this contractor through the UI. Until then, the recoupment-populated render path is claimed **nowhere** in lane evidence. This satisfies mission rule 3 in the negative direction: unmeasured texture is registered as unmeasured, never as confirmed.

## Harness note
Probes used rollback-transactions throughout: enforcement texture is fully observable without estate mutation. Post-matrix census confirms 0 event rows persisted. The correct actor-context oracle (`lpos_runtime_management` + `app.organization_id` — org id `e71748a9-cd90-4876-812b-6730cf1e257f`, *not* the stale constant from an earlier estate) is now canonized in the harness inventory.

## Reproduction
Harness: `.tmp-tp-recoup-matrix.ts` in workspace root (ephemeral per convention). Probes are idempotent and non-mutating; re-runnable against the verify estate at any time.
