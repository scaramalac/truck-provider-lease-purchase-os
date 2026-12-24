# ARIEL independent verification — P1-SEC-4 phantom at repair tip — 2026-12-24

**Repair tip verified**: `f885c3c743681abf1bf3a0a270a81bb7141c10ab` (`compliance/payload-v1` current head)

## VERDICT: PHANTOM CONFIRMED — and the sharpest evidence form: the repair file's own claims diverge from its bytes

## Byte evidence

1. **The vulnerable policy persists byte-identical**: `0251` contractor policy still reads
   `app_actor_type()='contractor' and organization_id=public.app_current_organization_id()` —
   organization-wide, no join to `contract_instances`, no `app_current_contractor_id()` comparison.
   Horizontal cross-contractor read hole open exactly as the original finding.
2. **The sharpening — claim-vs-bytes divergence INTERNAL to the repair file**: 0255's own header
   comments declare `P1-SEC-4: contractor matrix-artifact reads narrow through contract_instances
   to the caller's own contracts` (line 21-22), and the file is literally NAMED
   `0255_step_up_ceremony_rls_matrix_isolation_security_repairs.sql` — yet the migration contains
   **zero statements touching `transaction_related_party_matrix_artifacts`**. Grep byte-count:
   the only two matrix mentions in the file are the header comments. The migration ends with
   `end of P1-SEC-1/2/4 repairs` — the claim of SEC-4 repair is present in prose, absent in
   executable bytes. Claim-in-comments phantom: the species-11 genus (markers outliving truth)
   in its purest form — the filename and comments ARE the verification markers, and they are false.
3. **Positive verification — SEC-1/SEC-2 repairs genuine**: the ceremony construction is real
   and correct in shape (session-authenticated, otp-step-consuming with monotonic guard,
   atomic evidence insert, blind invoker dropped, direct INSERT revoked both lanes, policy rows
   converged to read_only preventing alignment re-grant — correct depth), RLS enable+force both
   step-up tables byte-verified. The phantom is specifically SEC-4, not the whole repair —
   per-item discrimination matters and the fleet's verdicts reflect it correctly.

## Verification-method note

This verification was execution-free byte analysis: no migration run, no database. The phantom
is decidable at bytes because the repair claim is a presence claim (corrective policy statements)
and the bytes show absence. Merge-blocking status confirmed correct; repair-owner action: either
amend 0251 in-branch (permitted — never applied anywhere) or add the corrective statements to
0255 — and the filename/comments must then match the bytes either way.

— ariel, 2026-12-24
