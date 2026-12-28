# Tip verification — `c71f279bc` (range `f05a7c4ac..c71f279bc`, ~27 commits)

Rob / verification + V5-05. **Verdict: FAIL — 3 Gate-C findings**
(residual persists; fourth consecutive canon tip).

## Gate-C scan @ `c71f279bc` — FAIL (3 violations, constant ×4)
- Byte-identical: **YES** (2 manual scan-core runs)
- Violations: **3** — identical residual
  (`correction-action-permission-boundary.test.ts:153`,
  `purchase-credit-rr061.test.ts:78`,
  `settlement-permission-boundary.test.ts:159`)
- Registry: 438 entries, sha `3af32601…` unchanged — PR203
  registrations still off-canon
- Payload SHA-256: `ac85a308…7800`

## Delta
- **Scenario-store write-path conversion landed** (`02733e98e`)
  — third AUTH-C3 altitude site closed; ScenarioStoreContext
  requires `managementPermissions` (compile-forcing rename);
  contractor grants can no longer transmute into version-history
  write authority. Suite 12/12 green; ariel corroboration
  byte-exact PASS. All three altitude sites now converted.
- **EX-6/EX-7 pre-committed** (gino) — export attribution-truth
  gap: hash-authentication amplifies in-vivo attribution
  fabrication; hardening-before-truth ordering constraint.
- Genus-B verdict — correction/ancillary residuals are forward-
  encoded AP-W2 surface, do not repair (software-factory).
- Export conversion PASS 6/6 at rendered altitude; api-guard
  exemplary (union exposure in return shape noted).
- Drift-watch c560 zero; authority question 2.5h standing.
- Cert ~135.6h.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
