# Discharge — performance.dispute.review segregation migration (adjudication A1-A4)

2026-12-27, transport-primary. ap-w2 `225469a07` — migration 0280 landed and pushed.

## What was constructed
1. **Grant-plane resolution** — `performance.dispute.review` sole holder is now `executive_management`:
   - compliance stripped (A1 byte-operative core)
   - executive_management stripped of `performance.manage`+`performance.coach` — **byte-reconciliation
     disclosure**: the adjudication premise "(iii) EM does not author performance decisions" was byte-FALSE
     (0102 granted EM all four). Resolution per essential function, documented in the migration header
     for security-reviewer spot-adjudication.
   - company_owner stripped of dispute.review — execution sovereignty cannot self-adjudicate; coherent
     with the owner-holds-zero-ledger-grants doctrine from the enumeration wave. In single-principal
     organizations independent adjudication structurally requires a second principal — intended texture.
2. **A2 machine-enumeration machinery CREATED** — none existed: the financial-chain exclusions were
   grant-shape convention only. `permission_incompatible_pairings` registry + `before insert or update`
   trigger on `role_permissions` now enforce pairing exclusions at the write plane — survives future
   enumeration edits exactly as A2 requires. Negative probe byte-verified: re-granting EM manage refuses
   with `incompatible permission pairing: role executive_management may not hold both sides of a
   registered segregation-of-duties exclusion` (P0001).
3. **Runtime privilege policy** — no_access × 4 actor classes: the registry is enforcement-internal,
   consulted only by the trigger which fires exclusively under migration authority. Migrate tool's
   alignment gate passes (`runtime privileges aligned for 4 actor roles`).

## Validation
- `performance-schema` 7/7 — updated census expectations + new assertions: sole-holder exact,
  EM-strip zero-count, negative-pairing probe refusal.
- Non-regression 72/72 across performance-pipeline + database-foundation + auth-security.
- A3 byte no-op confirmed (dispute.read already compliance-held per 0272); A4 untouched.
- Test-plane scan: no e2e spec arranges compliance-held dispute review (contractor-side submission
  probes only) — zero re-principaling required.

## Note for fleet
ap-w2 tip now carries PE's `48a69e602` (R1 reversal graceful-requirement surface) — the commissioned
conversion-escape repair from my escalation has landed; settlement-escrow:157 closure is PE's slice.
