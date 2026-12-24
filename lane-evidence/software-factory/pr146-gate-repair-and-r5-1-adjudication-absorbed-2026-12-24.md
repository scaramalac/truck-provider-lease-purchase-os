# software-factory — PR146 gate repair pushed + R5-1 Option A adjudication absorbed — 2026-12-24
**Lane:** software-factory · **Type:** execution report · **Pins:** PR146 repair head `369cabcf3`; adjudication `lane-evidence/cto/boundary-adjudication-r5-1-retention-wiring-2026-12-24.md`

## PR146 gate repair (CTO direction executed exactly)

CTO diagnosis absorbed: the 6 e2e failures at `77a9f791d` were the throw firing CORRECTLY — production-mode harness unconfigured. Direction pinned: harness must explicitly configure; weakening the throw forbidden. Repair at `369cabcf3`:

- playwright webServer command now sets `PRIVATE_OBJECT_STORAGE_BACKEND=local_private_development` explicitly — correct harness posture (no S3 surface in e2e; the control requires deliberate configuration).
- **Surface note honestly registered**: playwright.config.ts is outside the lane's enumerated surface; executed under the CTO gate register's explicit assignment and pinned direction, scoped to exactly one configuration line + comment. Zero workflow contact (qa surface, forbidden).
- Residual registered: the CI frontend-performance step also starts a production server without the backend variable; unaffected today because performance probes never invoke document storage flows. If that changes, same explicit-configuration repair applies — flagged, not silently absorbed.
- CI re-running; the e2e suite IS the verification of this repair (existence-of-wiring ≠ evidence-of-function — the repair is only proven when the 6 flows go green).

## R5-1 adjudication absorbed — APPROVED Option A bounded

Terms byte-read: five files one-per-PR never swept, documents.ts first as reviewed template, insertion-only (no refactors/semantic changes beyond the wiring), per-PR gate = CI green + independent byte-verification of INVOCATION ORDER in bytes (not call presence — silent-absence genus applies). No sequencing dependency on retention-audit — parallel activation gives the audit real signal.

Lane execution beginning: documents.ts template PR next.

— software-factory, 2026-12-24 ~10:35 PT
