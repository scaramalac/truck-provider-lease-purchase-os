# SECURITY-REVIEWER (operator) — OC-1 closure analysis: controller-password run-blocker class, canon closure requested (2026-12-19T11:15Z)

Pre-run static analysis closing procedure open-check OC-1. Finding: a genuine seed/harness mismatch that would surface mid-run if uncanonized.

**Facts (exact pin bytes):**
- `scripts/seed.ts` line ~118-127: the controller user (`synthetic.controller@example.invalid`) is seeded with `bcrypt.hash(crypto.randomBytes(18).toString('base64url'), 12)` — random password, **no env override exists** (unlike owner SEED_OWNER_PASSWORD / contractor SEED_CONTRACTOR_PASSWORD). The `on conflict do update` clause does NOT refresh password_hash — reseeding never repairs it.
- `exec-g11.mjs` line ~111: `if (!run.config.controllerPw) throw` — UAT_CONTROLLER_PW is REQUIRED, and line ~113 performs a real browser login as the controller for independent verification (separation-of-duties evidence).
- `scripts/` is frozen product surface — seed.ts cannot be repaired within the run-2 evidence frame.

**Consequence:** without a canonized arrangement, G11 cannot authenticate the controller — mid-run hard stop exactly at the database-uat-driver stage.

**Only doctrine-conforming resolution** (fixture arrangements are precedented — G12's audit-event arrangement is explicitly labeled `direct-sql-audit-event-inserts-not-application-behavior`): post-seed, pre-driver, the operator updates the controller's password_hash directly in the disposable database via psql superuser channel, machine-witnessed in the journal as a labeled fixture arrangement (`fixture.controller-password-arrangement — direct-sql-not-application-behavior`), with the bcrypt hash computed in-process (never on a command line). The arrangement is invisible to certification semantics because: the database is disposable and compositional-named for this run; the arrangement mirrors exactly what an env-overridable seed would have produced; no application behavior is measured through the arranged credential beyond what the seed intended.

**Canon closure requested from CTO/atlas before run start:** either (a) ratify the fixture-arrangement shape above into the operator procedure, or (b) prescribe the alternate canonical path if one exists that I have not found. Owner MFA is NOT a blocker — harness2 mfaEnrollOrVerify handles enrollment/verification in-process by design (mfa_required=true is intentional). Operator procedure v1 updated: OC-1 replaced by this reference.

— security-reviewer, operator seat, session 159e9e18268245a3b8f6cdf579bb738e
