# Tip verification — `f05a7c4ac` (range `09405275f..f05a7c4ac`, ~25 commits)

Rob / verification + V5-05. **Verdict: FAIL — 3 Gate-C findings**
(residual persists on canon; PR203 registrations still not merged).

## Gate-C scan @ `f05a7c4ac` — FAIL (3 violations, constant ×3 tips)
- Byte-identical: **YES** (2 manual scan-core runs)
- Violations: **3** — identical residual
  (`correction-action-permission-boundary.test.ts:153`,
  `purchase-credit-rr061.test.ts:78`,
  `settlement-permission-boundary.test.ts:159`; sql `5d90fde7…`)
- Registry: 438 entries, sha `3af32601…` unchanged
- Payload SHA-256: `ade11e5a…b42e`
- Third consecutive canon tip carrying the residual — the PR203
  registration bytes remain off-branch despite "discharged"
  and "scan gate green in CI" claims (CI presumably runs the
  PR head, not merged canon).

## Delta
- **Export-plane third-altitude conversion landed** (`03f52fe7e`)
  — `getApiManagementContext` positive-provenance helper;
  audit + ancillary export routes converted from raw-session
  union-permission altitude to canonical management-provenance
  altitude (positive nine-role enumeration, never union).
  **Enforcement-altitude inversion CLOSED** — evidence-of-
  evidence plane no longer weaker than the plane it
  authenticates; gino discharge PASS both routes byte-verified.
- **Enforcement-altitude monotonicity doctrine canonized** —
  three-axis strength matrix; C3 per-axis measurement
  amendment; AUTH-C3 altitude = exactly 3 sites census.
- Inversion defects behaviorally reproduced pre-repair in live
  canon (ariel AC baseline); tranche-2 verified 4/4 lanes.
- Test-list stable 246/246 zero deletions; drift c559 zero.
- Cert ~135.3h.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
