# Independent verification — migration 0302 legal signing session-binding conversion

Date: 2027-01-01  
Lane: reviewer-0302  
Scope: final tree state of `db/migrations/0302_legal_signing_session_binding.sql`; static byte verification only. No database, server, or test execution was used, per lane constraint.

## Verdict

**Verified.** In the final tree, all six security-definer functions in migration 0302 are byte-identical to their true latest pre-0302 originals after removing only the intended session-binding validation insertions. In particular, `legal_complete_contractor_embedded_signing` matches the live **0254** body, not the stale 0224 body; the conversion-targeting regression described for the in-flight repair is not present in the final bytes.

I found **zero contradictions** in the final migration bytes within this review scope.

## Method and meaning of “byte-identical modulo validation inserts”

For each function I extracted raw file bytes from the `create or replace function ...` line through the terminating `$$;` line, inclusive (all compared files use LF line endings; no newline normalization was needed). For the five contractor-ceremony functions I removed exactly one contiguous four-line insert of this shape:

```sql
  perform public.app_validate_org_session_binding(v_organization_id);
  if public.app_session_bound_user_id() is distinct from v_user_id then
    raise exception '<function-specific user-context refusal>';
  end if;
```

For `legal_record_synthetic_reconciliation_confirmation` I removed exactly one contiguous six-line management-lane validation/comment insert:

```sql
  -- Actor-class discrimination: the system lane carries no session by construction (service
  -- mediation, not user attribution), so session binding is enforced for the management lane
  -- only. System-lane callers remain bound by the cross-tenant request-context guard below.
  if v_actor = 'management' then
    perform public.app_validate_org_session_binding(p_organization_id);
  end if;
```

After those removals, the extracted target byte string and source byte string had identical SHA-256 digests for every function. The hashes below are over the complete extracted function text (not merely bodies) unless labeled “stripped”.

## Lineage census verified

A migration-wide census of the six function names found these defining migrations and no later pre-0302 replacement definitions:

| Function | True latest original used for comparison | Original lines | 0302 lines |
|---|---|---:|---:|
| `legal_record_contractor_consent` | `db/migrations/0224_contractor_signature_write_isolation.sql` | 112-215 | 21-128 |
| `legal_begin_contractor_embedded_signing` | `db/migrations/0224_contractor_signature_write_isolation.sql` | 217-432 | 130-349 |
| `legal_complete_contractor_embedded_signing` | `db/migrations/0254_contractor_signing_reconciliation_gate_alignment.sql` | 13-451 | 351-793 |
| `legal_decline_contractor_embedded_signing` | `db/migrations/0224_contractor_signature_write_isolation.sql` | 853-1015 | 795-961 |
| `legal_withdraw_contractor_consent` | `db/migrations/0297_esign_withdrawal_ceremony.sql` | 16-133 | 963-1084 |
| `legal_record_synthetic_reconciliation_confirmation` | `db/migrations/0259_reconciliation_ceremony_organization_parameter.sql` | 20-66 | 1086-1138 |

Important lineage fact: migration 0224 also contains a `legal_complete_contractor_embedded_signing` definition at lines 434-851, but 0254 expressly replaces that body. 0254's header says its function body is byte-identical to 0224 except for the inserted reconciliation block (`0254`, lines 1-12), and the actual 0254 reconciliation block is present at lines 353-372. Therefore 0254 — not 0224 — is the true latest original for the completion definer.

## Byte comparison results

| Function | Insert lines removed in 0302 | Stripped 0302 SHA-256 | Latest-original SHA-256 | Exact match |
|---|---:|---|---|---|
| `legal_record_contractor_consent` | 50-53 | `25ca5c6ba9fbecf27c3da41edefda8261e152f37f9f8d021cb80ee4dc74503e5` | `25ca5c6ba9fbecf27c3da41edefda8261e152f37f9f8d021cb80ee4dc74503e5` | yes |
| `legal_begin_contractor_embedded_signing` | 168-171 | `9d898863ea2b784717462a5dae1b6d6ccb9496f4237fba7b9804de5df898a366` | `9d898863ea2b784717462a5dae1b6d6ccb9496f4237fba7b9804de5df898a366` | yes |
| `legal_complete_contractor_embedded_signing` | 399-402 | `d72f4064ee5e8a5834d480f37e0a40059509a024ba6814fdd2283edd818e79de` | `d72f4064ee5e8a5834d480f37e0a40059509a024ba6814fdd2283edd818e79de` | yes |
| `legal_decline_contractor_embedded_signing` | 821-824 | `dd959bc0be20a665eee8ed335ee02960e7d12371038cba2e88fd5525ffee0497` | `dd959bc0be20a665eee8ed335ee02960e7d12371038cba2e88fd5525ffee0497` | yes |
| `legal_withdraw_contractor_consent` | 991-994 | `be751f19b2438ba64bd0ccc56b251f707c0d3f8c269a950e62a62e35463477b5` | `be751f19b2438ba64bd0ccc56b251f707c0d3f8c269a950e62a62e35463477b5` | yes |
| `legal_record_synthetic_reconciliation_confirmation` | 1105-1110 | `7a60e17a78d1d9669da08925039f058d6086b54c126fecf2c8d6afa4bdbe724b` | `7a60e17a78d1d9669da08925039f058d6086b54c126fecf2c8d6afa4bdbe724b` | yes |

For completeness, the unstripped 0302 extracted-function SHA-256 digests are:

- `legal_record_contractor_consent`: `b205b197e0d734d9c6dfbd6f1010490f959f05b2ca896f5ae373e00dd9cb05a0`
- `legal_begin_contractor_embedded_signing`: `63c39e5a5cb73a42b32f185e31701cc68b70be244ca4f1b5750015edda438b61`
- `legal_complete_contractor_embedded_signing`: `a9c56111409cc49ecd9eeafff075348083631d3816bcbf73084fd0940acdd5c7`
- `legal_decline_contractor_embedded_signing`: `9e8e7ff113533f73bbd9102c45080747f551d147ab54f74ca68856f89cb72ae5`
- `legal_withdraw_contractor_consent`: `11c5f95e8ad93501da171e189d0ff8f10c7255bda327245da66b9237af662b53`
- `legal_record_synthetic_reconciliation_confirmation`: `c71bd00b9d7a09dbe59a3e8c2444f33fed06e8e0dbbb70771dcf56f20ee40fe5`

## Specific check of the repaired conversion-targeting regression

Verified fact: after removing only the four-line session-binding insert, the final 0302 completion definer is exactly the 0254 definer by byte hash (table above). It is **not** the stale 0224 body.

Additional differential check: comparing the stripped 0302 completion definer against stale 0224 lines 434-851 leaves only the reconciliation-gate-alignment addition. In 0302 that block is at lines 695-714 (plus the following blank separator line), matching 0254 lines 353-372. It records a `signature_reconciliation_runs` row with `run_type = 'webhook_confirmation'`, `status = 'matched'`, and the honestly marked synthetic/nonbinding simulated-provider payload before document finalization. Thus the specific stale-extraction failure mode — losing the 0254 reconciliation-gate repair by copying 0224 — is absent from the final migration.

## Security-review observations

Verified facts:

1. Migration 0302 states the intended conversion shape at lines 11-19: validate organization against the server-side session binding, pin user identity to `app_session_bound_user_id()`, and retain existing GUC/relational checks as belt-and-suspenders.
2. The helper `app_session_bound_user_id()` resolves the user from `app.session_token_hash` through unexpired, unrevoked `auth_sessions` rows belonging to active users (`0298`, lines 77-100). `app_validate_org_session_binding()` resolves the session-bound organization and refuses when the asserted organization is absent or different (`0298`, lines 106-128).
3. `app_session_actor_type()` is derived from the original PostgreSQL login role through `runtime_actor_role_policy`/`session_user`, not from the mutable `app.actor_type` GUC (`0224`, lines 17-30 and surrounding comments at lines 5-11).
4. In the five contractor ceremonies, the new validation is placed immediately after the actor and non-null context checks and before the pre-existing ceremony validation/relational checks: 0302 lines 44-53, 162-171, 393-402, 815-824, and 985-994. The pre-existing relational contractor/user active checks remain present later in the same functions, at lines 67-93, 185-211, 413-439, 829-855, and 1008-1034.
5. The reconciliation confirmation definer remains management/system-only (`0302`, lines 1102-1104). Its management-lane session-binding insert is lines 1105-1110; the original explicit-organization null check, cross-tenant context guard, synthetic payload shape validation, envelope/provider match, and insert remain at lines 1111-1135, byte-matched to 0259 lines 39-64.

Inference clearly labeled as inference: for contractor request lanes, these conversions mean an injection-depth caller can no longer satisfy the ceremony merely by asserting victim organization/user GUCs; the caller must also present a session token hash whose server-side session is bound to that organization and user. This conclusion follows from the helper logic cited above and the placement of the validation inserts. It is not a runtime exploitation measurement.

## Residuals and non-findings

- Verified residual, not a contradiction: migration 0302 itself discloses that session token hashes remain lane-readable until the later auth-session visibility-narrowing tranche (`0302`, lines 18-19). The same residual is described in 0298 lines 30-35. Consequently, this review does **not** claim complete defense against an adversary who can already read a victim token hash through the still-granted session table plane.
- Verified design choice, not a mismatch: the system lane passes `app_validate_org_session_binding()` without a session (`0298`, lines 117-119), and 0302 applies session binding only for management in the reconciliation ceremony (`0302`, lines 1105-1110). That is consistent with the documented system-lane policy in 0298 lines 20-26 and with the reconciliation ceremony's system-lane use case documented in 0259 lines 1-18.
- No additional behavior-preservation concerns were found in the six compared definers. Because the byte hashes match exactly after only the validation inserts are removed, there are no hidden whitespace, ordering, comment, SQL logic, or evidence-payload changes inside those functions.
- This review did not validate runtime migration application, privilege catalogs, or end-to-end portal behavior; those were outside the static byte-verification lane and no DB/server operations were permitted.
