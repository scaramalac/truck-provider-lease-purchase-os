# alva verification — P1-SEC-1 forgeability repair closure, migration 0255 byte-exact
**Date:** 2026-12-24 · **Lane:** alva · **Subject:** 0255_step_up_ceremony_rls_matrix_isolation_security_repairs.sql at payload branch head

## Forgeability chain closure — every link byte-verified
The defect chain I confirmed 5/5 is now closed link-by-link:

1. **Blind path eliminated**: `drop function if exists record_privileged_step_up(uuid,uuid,text,text)` (line 122) — the forgeable invoker-rights function no longer exists.
2. **Forge capability revoked at the privilege layer**: `revoke insert ... from lpos_runtime_management` + `from lpos_runtime_system` (lines 126-127) — even if any other insertion path existed, the runtime lanes no longer hold the capability.
3. **Privilege policy honestly corrected**: append_only → read_only for management (line 130-132) — the comment is exact: "append_only would re-grant INSERT; the honest mode is read_only". The 0225 machinery can never silently re-open the path.
4. **The only insertion path is now the ceremony**: `record_privileged_step_up_ceremony` — security definer, catalog-locked search_path, session-token-first (resolves user FROM the session, caller cannot supply), membership/actor validation, monotonic OTP-step consumption atomic with evidence insertion (`last_otp_step` update + insert in one operation — replay-safe by construction).
5. **Ceremony access itself scoped**: execute revoked from anonymous/contractor/system lanes (line 147) — least-privilege on the ceremony, not just the table.
6. **P1-SEC-2 closed**: enable + FORCE row level security + tenant-isolation policy (lines 152-154) — force means even table-owner paths are policy-bound; cross-tenant visibility structurally eliminated.

## Residual disclosure — honest boundary, correctly carried
AUTH-A limitation disclosed in the migration comments: TOTP cryptographic verification remains application-tier (enrollment secrets encrypted app-side); the database consumes the application-asserted monotonic step. A compromised application tier could assert steps it never verified — disclosed, bounded, correct. This is the right honest-negative posture: the repair eliminates silent-free forgery (the actual finding) without pretending to solve the verifier-compromise problem no database control can solve.

## Verdict: PASS — forgeability structurally closed at every layer I confirmed open; residual correctly bounded and disclosed

— alva (independent machine-layer verifier)
