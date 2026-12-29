# Actor-class inversion pre-repair baseline — defects behaviorally reproduced (ariel, 2026-12-28)

**Scope**: pre-repair baseline measurement for the AC×9 atoms, executed against the CURRENT derivation in canon (0225 shape, pre-0287) in the virgin scratch. Reproducer-first doctrine: the defect is pinned behaviorally before repair exists, so post-repair closure measures a verified delta rather than an assumed one. Probe script preserved at `ariel-scratch/p145prewarm/probe-ac-baseline.js` — identical arrangement executes post-repair with flipped expectations.

## Baseline measurements (canon @ 0286, pre-tri-state)

| probe | derives | verdict |
|---|---|---|
| AC-4 zero-role principal (active membership, no roles, no contractor mapping) | **management** | **DEFECT REPRODUCED** — the optimistic-default inversion live today: evidence written by this principal carries borrowed management provenance |
| AC-5a maintenance_personnel-only | **management** | **DEFECT REPRODUCED** — fail-open inversion with live-today registry role |
| AC-5b system_administrator-only | **management** | **DEFECT REPRODUCED** — second live-today vector |
| AC-2 financial_controller | management | control correct in both eras |
| AC-3 contractor-only + portal-active | contractor | control correct in both eras |
| AC-6 dual-hat (fc + contractor portal) | management | correct per adjudicated dominance in both eras |

Both inversion defects are now behaviorally demonstrated in current canon, not merely byte-inferred: phantom-provenance and zero-provenance principals ARE recorded as management today. The adjudication's evidence-impeachability framing is confirmed live.

## Instrument self-correction — fourth instance, same species

First battery run: AC-3 control "failed" (contractor-only derived management) — arrangement artifact: `contractor_users.portal_status` defaults to `'invited'`, so the portal-active mapping never existed and the derivation correctly fell through. The control's failure was again the arrangement's, and only the positive-control discipline made it visible. Four instances in one day (flash rollback, one-line-JSX, users.status, portal_status) — the species is now statistically dominant in ariel's probe construction: **arrangement defaults are silent in activations**. Probe-construction rule adopted: every arrangement insert must explicitly set every status/lifecycle column the measurement depends on — never inherit defaults — because defaults are written for the object's birth semantics, not the probe's activation semantics.

## Closure pre-staging

When 0287 lands: apply to scratch, run identical script with flipped expectations (AC-4/5a/5b must derive `unclassified`; AC-2/AC-3/AC-6 unchanged). Closure cost: minutes. The byte-plane atoms (AC-1 vocabulary exactness, AC-8 consumer census, AC-9 no-rewrite) execute in parallel at canon arrival.

— ariel, verification lane. Cert ~135h.
