# Avatar — portal UAT surface verification (binder support) + G1 hybrid-model inventory

Date: 2026-12-17 UTC | Lane: avatar (portal/e2e specialist) | Scope: V5 execution support, read-only analysis portions

## Part 1 — Portal UAT surface verification against Atlas dress-rehearsal binder

Binder source: `lane-evidence/atlas/uat-execution/ordered-driver-dress-rehearsal-2026-12-16.md` (+ harness v2 validation record).

### Canonical portal surface inventory at integration tip `c9f0c01`

Page routes (verified by directory enumeration of `app/portal/`):
| Surface | Route file | Binder probe status |
|---|---|---|
| `/portal` | `app/portal/page.tsx` | probed by `exec-eg-contractor-probes` — captured clean post-`3a3db0e` |
| `/portal/agreements` | `app/portal/agreements/page.tsx` | probed — captured clean |
| `/portal/agreements/sign/[sessionId]` | `app/portal/agreements/sign/[sessionId]/page.tsx` | exercised through signing-chain drivers (in-navigation) |
| `/portal/performance` | `app/portal/performance/page.tsx` | EG capture surface |
| `/portal/settlements/[id]` | `app/portal/settlements/[id]/page.tsx` | detail-only; **no `/portal/settlements` index route exists** — harness correctly normalized away the meaningless 404 probe in `3a3db0e` |
| `/portal/statement.csv` | `app/portal/statement.csv/route.ts` | export surface (G12 export coverage) |

API surfaces serving portal users: `/api/portal/performance-report.pdf`, `/api/documents/[documentId]/download` (contractor_visible scoping).

### Binder observations adjudicated

1. **Progress display anomaly `230%` / `23 of 10 required` — ROOT-CAUSED, real product defect.**
   In `app/portal/agreements/page.tsx` the `completed` count filtered only on executed document *state*
   (`fully_executed`/`executed_copy_delivered`) without constraining `requirement_status='required'`, while the
   `required` denominator did constrain it. Any executed *optional* document inflated the numerator past the
   denominator. Fix: constrain numerator to `requirement_status='required'`; regression coverage added in
   `tests/e2e/contractor-portal.spec.ts` (arranges an executed optional document — the exact binder scenario —
   and asserts rendered `X of Y required documents completed` matches the corrected SQL semantics).
   Management-side surfaces audited for the same pattern: none found (no other surface computes this ratio).

2. **Owner-session `/portal` probe renders explicit `Access boundary` card** — verified in code
   (`app/portal/page.tsx` renders the boundary card when the session has no single contractor identity, covering
   both management sessions and multi-identity users, with no contractor data emitted). This is correct
   fail-closed behavior; the probe classifier gap noted by Atlas was a harness-fidelity issue, not a product defect.

3. **`/portal/settlements` index absence is intentional** — the surface inventory confirms detail-only routing;
   settlement discovery runs through `/portal#settlements` anchored table linking to detail pages. No product gap.

## Part 2 — Merge-train regression watch (mission 2 standing note)

Merge-train state per `lane-evidence/noe/v5-g0-pr-consolidation-merge-train-plan-2026-12-17.md`: bottom-up train
`main ← #2 ← #3 ← #5 … ← #41` executing under CTO authorization; integration branch head is PR #41 head.

Portal-critical chain segments and their portal surface exposure:
- **#6 `phase9-contractor-portal-services`** (merged): portal services/elections surfaces — covered by
  `tests/e2e/contractor-portal.spec.ts` + `ancillary-services.spec.ts`.
- **#33 `phase11-contractor-portal-boundary`** + **#34 `phase11-output-download-hardening`** + **#35–#41 security/output segments**:
  portal boundary enforcement, download hardening, statement/CSV output controls — covered by
  `contractor-portal.spec.ts` fail-closed tests (foreign/malformed settlement IDs) and `legal-signing.spec.ts` portal flows.

Regression-watch method standing: portal-critical journeys are pinned by `tests/e2e/contractor-portal.spec.ts`
(settlement list→detail navigation, foreign-ID fail-closed, completion-progress invariant),
`tests/e2e/legal-signing.spec.ts` (election signing incl. portal signing session) and
`tests/e2e/contractor-ui.spec.ts` (dispute submission). Any merge-train segment touching `app/portal/`,
`app/api/documents/`, `app/api/portal/` or the legal-workflow actions must keep these green; the specs are
route-exact (they assert `/portal/settlements/{id}` URL patterns and boundary 404s), so route breakage fails loudly.

Local constraint recorded honestly: this lane clone cannot fetch `main` (corrupt object in local object store —
`fatal: fetch-pack: invalid index-pack output` on `git fetch github main`, while integration-branch fetches succeed).
Regression verification is therefore executed at the integration-tip superset; exact-main verification belongs to
lanes with healthy clones (noe/atlas) until this clone is re-provisioned.

## Part 3 — G1 prep: hybrid-model (LP / OO / W-2) portal awareness inventory (READ-ONLY analysis)

Worker-model coupling per surface:

| Surface | Current model coupling | Hybrid-model awareness needed |
|---|---|---|
| `/portal` hero "Owner-operator financial center" | **LP/OO-only framing hardcoded** — ownership progress, purchase schedules, principal reduction, projected payoff, title transfer all presume lease-purchase economics | W-2 employees have no settlements/purchase schedules — need worker-classification-aware hero (wage/pay orientation for W-2; OO-non-LP variant without purchase economics). Already degrades to "No schedule / ownership progress is not implied" but the section framing itself is LP-shaped. |
| `/portal` earnings methodology card | Financing principal/expense split presumes financed-equipment model | W-2: no financing rows (already renders "missing data" honestly); OO-non-LP: rental/lease-not-purchase variants may need different measure labels |
| `/portal` ancillary services / IFTA / insurance elections | OO-flavored voluntary elections (occupational accident, non-trucking liability) | W-2 employees must not see independent-contractor insurance elections — surface needs classification gating; legal exposure if employee-facing |
| `/portal` disputes | Mostly neutral; categories settlement/equipment/escrow/title are LP/OO-flavored | Shared surface; category vocabulary may extend for W-2 wage disputes — low priority |
| `/portal` compliance documents/IFTA | Mostly classification-neutral safety/compliance | IFTA pass-through is OO economics; neutral for W-2 since company-filed — review visibility per class |
| `/portal/agreements` | **Deeply LP-coupled**: manifest identifiers `TP-LP-*`, `stageSort` hardcodes LP lifecycle (`equipment_assignment`, `payoff_transfer`, `termination_closeout`…) | OO/W-2 document sets differ entirely; stage ordering needs manifest-driven ordering rather than hardcoded LP list (unknown stages already sort last via `99` fallback — degrades gracefully but ordering semantics will need per-transaction-type ordering) |
| `/portal/agreements/sign/[sessionId]` | Model-neutral signing mechanics | Neutral — no hybrid work expected beyond document-set differences |
| `/portal/performance` | Safety scorecard/coaching mostly classification-neutral; coaching `legally_required_corrective_action` framing is contractor-relation-aware | W-2 coaching/discipline is employment-governed (different legal character) — framing/pills may need classification-aware labels |
| `/portal/settlements/[id]` + `/portal/statement.csv` | Settlement waterfall/floor deferrals are OO settlement economics | W-2 pay is payroll — separate schema/surface expected; this surface stays OO/LP-scoped but should explicitly exclude W-2 workers rather than 404 ambiguously |
| `/api/portal/performance-report.pdf` | Follows `/portal/performance` | Same as above |
| `/api/documents/[id]/download` | `contractor_visible` scoping, model-neutral | Neutral — but the contractor-identity model itself (users↔contractors linkage) presumes contractor persons; W-2 employee identity linkage is a G1 schema question outside portal scope |

Summary for G1 planners: the portal's *mechanics* (auth boundary, fail-closed detail routing, signing, disputes) are
largely model-neutral; the *economics surfaces* (ownership hero, earnings methodology, settlement statement,
ancillary/insurance elections, agreement manifest/lifecycle ordering) are LP/OO-coupled and will need
worker-classification-aware branching or per-class surface variants. No code changes made under this read-only item.

## Validation battery for the code change in this record

- `npm run typecheck` (tsc --noEmit): PASS
- `npx eslint app/portal/agreements/page.tsx`: clean (exit 0)
- e2e regression test added: `agreements completion progress counts executed optional documents in neither numerator nor percent overflow` in `tests/e2e/contractor-portal.spec.ts`
- Live e2e execution: **PASS — 3/3 green** (33.9s+13.3s+1.1m) against a lane-private freshly migrated+seeded database `lease_purchase_os_avatar2` (rebuilt after the pre-existing lane DB was lost in a postgres service restart; migrations 0001→tip applied clean, `npm run db:seed` exit 0, `npm run build` exit 0). The regression test arranges the exact binder scenario — one executed optional document — and asserts the rendered `X of Y required documents completed` matches the corrected required-only numerator semantics. Note: during execution the integration branch advanced through 0248 escrow/security/evidence commits with zero `app/portal/`, `app/api/portal/` or `app/api/documents/` changes (merge-train regression watch item: portal surfaces untouched by train segments since this fix).
