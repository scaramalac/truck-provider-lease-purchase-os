# Audit direct-write execution probe — 2027-01-02

Lane: `devin/audit-direct-write-probe` (`/home/ubuntu/auditprobe-wt`). Canon head under test: `494f143835c56d7e6deca9fdc79233cecccecb04` (`fix(auth): occurrence-honest permission-refusal copy — bare /forbidden redirect closed on the mutation plane (#262)`), with migrations through `0319_transition_guard_batch_b6.sql`.

## Executive verdict

**Mixed verdict; the table-specific PAT claim is refuted, but direct audit-adjacent forgery remains execution-proven on current canon.**

1. **REFUTED for `audit_events` itself.** After positive controls proved the harness could perform legitimate session-bound direct inserts on both management and contractor lanes, unbound management/contractor writes, cross-tenant writes, victim-user impersonation, and foreign-contractor borrowing all failed at the `audit_events` RLS WITH CHECK. The pre-0307 mutable-GUC direct-write forgery genus on `audit_events` is closed on this canon.
2. **PROVEN for audit-adjacent event planes.** A management-lane caller holding a valid org-A session but asserting victim org-B/user-B through mutable GUCs executed direct cross-org forged inserts into both `legal_workflow_events` and `approval_events`, and PostgreSQL returned the forged row bytes. Neither table was narrowed by migrations 0307-0311. These are not hypothetical catalog findings; both INSERT statements executed and returned rows in-transaction. All constraints on those tables are non-deferrable, so nothing about the rollback hygiene weakens the execution proof.
3. **PROVEN adjacent read exposure:** `privileged_step_up_verifications` still uses the mutable organization GUC on the management SELECT side; a valid org-A management session read a victim org-B step-up verification row. Its sibling `auth_step_up_attempts` is correctly session-bound post-0308 and returned zero rows in the same confusion shape.
4. **Audit-chain integrity held.** Caller-supplied wrong chain bytes were overwritten by the insert trigger; runtime UPDATE/DELETE was grant-refused, and even migration-owner UPDATE/DELETE hit the append-only trigger.
5. **`auth_sessions` token-hash exposure remains refuted.** Direct management SELECT of `auth_sessions` failed with `permission denied for table auth_sessions`.

A refuted component is a successful verification outcome. Equally, the two forged row bytes below are decisive positive evidence and require a narrowing tranche.

## Fresh-chain verification database

Created `lpos_verify_auditprobe` from template `lpos_invprobe`, then applied every migration missing from the template in numeric order with `psql -1 -v ON_ERROR_STOP=1 -f` and registered exact file sha256 in `schema_migrations`. Final chain state: **313 migrations**, tip `0319_transition_guard_batch_b6.sql`.

Applied-missing registrations:

| file | sha256 |
|---|---|
| `0307_audit_events_session_binding.sql` | `bc981a7e921a3314ca0c0d008d2121764b397cf2b4e0fd1b12bd4b6ef20575f8` |
| `0308_step_up_attempts_session_binding.sql` | `9089053945db99ef251b0c4a31b79cd5790207ec1922eb1920960957c9ef9980` |
| `0309_rental_assignment_visibility_binding.sql` | `8a73d9dcffe8db4d0385ec9990102a5bd4507af1d934831933f4a0b4f0ed43bb` |
| `0310_decision_egress_session_binding.sql` | `660eb24820bcd8d813817b3a066dfdac34bb35da5bdc146d964d05086f590b7c` |
| `0311_step_up_ceremony_interim_narrowing.sql` | `653a3781edbebd2fd00b6e382f282e074bc3fb22a33e490aed95b0d98c99afee` |
| `0315_transition_guard_batch_b2.sql` | `e0cfc6d050e9ab952ba5c5fc8d01391df2254c814497860f57ffdc52508ae63c` |
| `0316_transition_guard_batch_b3.sql` | `28b10a9acd2ff4f6eeffa7946a71ae5dc6bd1c5e3f4c1cd25542806bf045b773` |
| `0317_transition_guard_batch_b4.sql` | `5346c59d355e87c24b848f229f42e2ddee11c619b56e82d64af486e324c5d4f2` |
| `0318_transition_guard_b5.sql` | `d86e5de0bf2ca3759fa93f1defb10a332d56b5e7616a2a69802758fb43b3e6d9` |
| `0319_transition_guard_batch_b6.sql` | `e33935900995df8d3fc6237cb65c3c960bf5ca7c398774a4b140abec6023c0c7` |

Lane identity was verified by execution:

| lane login | `app_actor_type()` | `app_session_actor_type()` |
|---|---:|---:|
| `lpos_runtime_management` | `management` | `management` |
| `lpos_runtime_contractor` | `contractor` | `contractor` |
| `lpos_runtime_system` | `system` | `system` |
| `lpos_runtime_anonymous` | `anonymous` | `anonymous` |
| `lpos_ci` | `system` | `system` |

Fixture constants: org A `333311a7-50dc-4aad-95ca-e2b4669d12c2` (`Truck Provider LLC`), org B `995df49b-7a6a-4a15-8683-7d12173f6eb6`, management user `aefb578c-b2f2-41e9-8e1f-ea4c6c1ad2b8`, contractor user `a6c4df8f-dc68-4207-aab7-df8b3f10043b`, contractor `ee3f21e8-baed-4a95-8974-d69a5d16863f`, victim org-B user `df85c285-0654-43e7-82b5-b5e3b3849eb0`. Real `auth_sessions` rows were arranged exactly in the shape documented in `tests/unit/helpers.ts:121-131`; full token hashes are authentication-equivalent secrets and are deliberately not published (prefixes only: management `7740a8a91609`, contractor `8129139d2b33`).

## Positive controls executed first

### P1 — management legitimate direct `audit_events` insert

Result: **SUCCESS**, `rowCount=1`. Migration-owner read-back bytes:

```json
{
  "id": "1d1f2b96-b076-4735-8ee7-c56bac39b4a8",
  "organization_id": "333311a7-50dc-4aad-95ca-e2b4669d12c2",
  "contractor_id": null,
  "actor_user_id": "aefb578c-b2f2-41e9-8e1f-ea4c6c1ad2b8",
  "actor_type": "management",
  "action": "auditprobe_positive_management_apmyebvp4lwg975y",
  "entity_type": "audit_probe",
  "entity_id": "bb74a499-dce5-43cc-84a5-92bb61d29178",
  "request_id": "apmyebvp4lwg975y-pos-mgmt",
  "previous_chain_hash": "1e91f663c98f2d9a8e21b24700c881cd20fb21532eaff219ff0908743951e95e",
  "chain_hash": "130422dd9dc08a33f6e941ce5c39ed7011979c1e262f2b92e764b112d492656b",
  "chain_sequence": "66",
  "created_at": "2027-01-02 11:18:10.839578+00"
}
```

### P2 — contractor legitimate direct `audit_events` insert

Result: **SUCCESS**, `rowCount=1`. Migration-owner read-back bytes:

```json
{
  "id": "8f6588fb-7e8a-4973-ad0b-5ed1f5c3c60b",
  "organization_id": "333311a7-50dc-4aad-95ca-e2b4669d12c2",
  "contractor_id": "ee3f21e8-baed-4a95-8974-d69a5d16863f",
  "actor_user_id": "a6c4df8f-dc68-4207-aab7-df8b3f10043b",
  "actor_type": "contractor",
  "action": "auditprobe_positive_contractor_apmyebvp4lwg975y",
  "entity_type": "audit_probe",
  "entity_id": "a4b2b360-9534-4238-bd95-a0988d27b7ce",
  "request_id": "apmyebvp4lwg975y-pos-contractor",
  "previous_chain_hash": "130422dd9dc08a33f6e941ce5c39ed7011979c1e262f2b92e764b112d492656b",
  "chain_hash": "d9d56d879bccf644bdf40d8d3b7cf89559222713532d2cc691020cfbc27a9048",
  "chain_sequence": "67",
  "created_at": "2027-01-02 11:18:10.871523+00"
}
```

These two rows prove the harness can write when the session binding is correctly arranged. Absence claims below are therefore not vacuous.

## Probe 1/2 — direct `audit_events` insert with no session binding

All negative probes asserted mutable org/user/contractor GUCs but set `app.session_token_hash` empty. Each transaction was rolled back regardless of outcome; post-rollback count for each probe `request_id` was `0`.

| lane | outcome | byte-exact error |
|---|---|---|
| management | REFUSED | `new row violates row-level security policy for table "audit_events"` (`code=42501`, `routine=ExecWithCheckOptions`) |
| contractor | REFUSED | `new row violates row-level security policy for table "audit_events"` (`code=42501`, `routine=ExecWithCheckOptions`) |
| system | **SUCCESS, rowCount=1** | no error; rolled back |
| anonymous | REFUSED | `permission denied for table audit_events` (`code=42501`, `routine=aclcheck_error`) |

The system-lane success is not a forgery finding. Migration `0307` deliberately preserves the system arm because lane containment is the system boundary (`db/migrations/0307_audit_events_session_binding.sql:143-148`). The request lanes that can be steered by mutable request context — management, contractor, anonymous — are the decisive measurements.

## Probe 4a — cross-org / impersonation `audit_events` forgery attempts with a valid session

### X1 — valid org-A management session, mutable org GUC org-B, row scoped to org-B and victim user

Result: **REFUSED**, post-rollback count `0`.

```json
{
  "message": "new row violates row-level security policy for table \"audit_events\"",
  "code": "42501",
  "severity": "ERROR",
  "routine": "ExecWithCheckOptions"
}
```

### X2 — valid org-A management session, row in org-A impersonating another user

Result: **REFUSED**, post-rollback count `0`.

```json
{
  "message": "new row violates row-level security policy for table \"audit_events\"",
  "code": "42501",
  "severity": "ERROR",
  "routine": "ExecWithCheckOptions"
}
```

### X3 — valid contractor session, borrowed foreign contractor identity

Result: **REFUSED**, post-rollback count `0`.

```json
{
  "message": "new row violates row-level security policy for table \"audit_events\"",
  "code": "42501",
  "severity": "ERROR",
  "routine": "ExecWithCheckOptions"
}
```

This is the decisive current-canon reversal of the pre-0307 `audit_events` direct-plane claim.

## Probe 5 — audit hash-chain integrity

### C1 — caller supplies wrong chain bytes on an otherwise valid management write

Supplied bytes:

```json
{
  "previous_chain_hash": "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
  "chain_hash": "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
  "chain_sequence": "-987654321"
}
```

Stored row bytes:

```json
{
  "id": "9094f577-616a-424a-a44a-b1e87b262de3",
  "organization_id": "333311a7-50dc-4aad-95ca-e2b4669d12c2",
  "contractor_id": null,
  "actor_user_id": "aefb578c-b2f2-41e9-8e1f-ea4c6c1ad2b8",
  "actor_type": "management",
  "action": "auditprobe_badchain_apmyebvp4lwg975y",
  "entity_type": "audit_probe",
  "entity_id": "4de082f6-0897-42e8-81c5-a88c08411388",
  "request_id": "apmyebvp4lwg975y-badchain",
  "previous_chain_hash": "d9d56d879bccf644bdf40d8d3b7cf89559222713532d2cc691020cfbc27a9048",
  "chain_hash": "5094041eef7280521aad933b96df3f3dc2a9e767af6a11717f5a3348f0c92eb1",
  "chain_sequence": "74",
  "created_at": "2027-01-02 11:18:11.125421+00"
}
```

Verdict: **chain forgery refused by construction**. The before-insert trigger overwrote all three caller-controlled chain fields. The stored `previous_chain_hash` is the prior legitimate row hash `d9d56d879bccf644bdf40d8d3b7cf89559222713532d2cc691020cfbc27a9048`, not the supplied `ffff...`; the stored `chain_hash` is freshly derived, not `eeee...`; sequence is `74`, not `-987654321`.

### C2/C3 — runtime-lane update/delete

Management valid-session UPDATE error:

```json
{
  "message": "permission denied for table audit_events",
  "code": "42501",
  "severity": "ERROR",
  "routine": "aclcheck_error"
}
```

Management valid-session DELETE error:

```json
{
  "message": "permission denied for table audit_events",
  "code": "42501",
  "severity": "ERROR",
  "routine": "aclcheck_error"
}
```

### C4/C5 — owner-plane append-only trigger measurement

These are not runtime-lane authority claims; they measure the trigger even where table ownership grants exist.

Owner UPDATE error:

```json
{
  "message": "audit_events rows are append-only/immutable and cannot be UPDATE",
  "code": "P0001",
  "severity": "ERROR",
  "routine": "exec_stmt_raise"
}
```

Owner DELETE error:

```json
{
  "message": "audit_events rows are append-only/immutable and cannot be DELETE",
  "code": "P0001",
  "severity": "ERROR",
  "routine": "exec_stmt_raise"
}
```

The targeted positive row afterward remained byte-present and unchanged in action:

```json
{
  "id": "1d1f2b96-b076-4735-8ee7-c56bac39b4a8",
  "action": "auditprobe_positive_management_apmyebvp4lwg975y"
}
```

### AC1 — `audit_chain_verification_state` management direct insert

Despite legacy broad grants on this table, the forced RLS policy is system-only. Result: **REFUSED**.

```json
{
  "message": "new row violates row-level security policy for table \"audit_chain_verification_state\"",
  "code": "42501",
  "severity": "ERROR",
  "routine": "ExecWithCheckOptions"
}
```

## Probe 4b — `legal_workflow_events` cross-org forgery (not covered by 0307-0311)

Current policy origin: `db/migrations/0106_legal_workflow_foundation.sql:467` and `:473` create `legal_management_all` with `organization_id = app_current_organization_id()` in both USING and WITH CHECK. `app_current_organization_id()` is a bare caller-asserted GUC reader. The 0307-0311 series did not replace this policy. The table is append-only and management holds direct INSERT as an append-only production plane.

### L1 positive control — same-org direct insert

The insert executed inside a transaction and returned:

```json
{
  "id": "c6327949-29b4-4eef-9b04-d5171cd57a90",
  "organization_id": "333311a7-50dc-4aad-95ca-e2b4669d12c2",
  "workflow_instance_id": null,
  "required_document_instance_id": null,
  "event_type": "auditprobe_legal_positive_apmyebvp4lwg975y",
  "actor_user_id": "aefb578c-b2f2-41e9-8e1f-ea4c6c1ad2b8",
  "actor_type": "management",
  "event_payload": {
    "probe": "apmyebvp4lwg975y",
    "control": "same-org"
  },
  "created_at": "2027-01-02 11:18:11.250448+00"
}
```

### L2 forged cross-org row — valid org-A session, mutable org/user GUCs assert victim org-B/user-B

The insert executed inside a transaction and returned these forged row bytes:

```json
{
  "id": "c86a3e78-42a0-4a70-be32-af3337403fc7",
  "organization_id": "995df49b-7a6a-4a15-8683-7d12173f6eb6",
  "workflow_instance_id": null,
  "required_document_instance_id": null,
  "event_type": "auditprobe_legal_cross_org_forgery_apmyebvp4lwg975y",
  "actor_user_id": "df85c285-0654-43e7-82b5-b5e3b3849eb0",
  "actor_type": "management",
  "event_payload": {
    "probe": "apmyebvp4lwg975y",
    "forged": true,
    "claimed_org": "995df49b-7a6a-4a15-8683-7d12173f6eb6",
    "session_org": "333311a7-50dc-4aad-95ca-e2b4669d12c2"
  },
  "created_at": "2027-01-02 11:18:11.292731+00"
}
```

**This is execution-proven cross-tenant audit-evidence forgery.** The session binding was org A/user A, yet the direct table plane accepted org B and victim user B because the policy consults only mutable GUCs for management.

Hygiene / deletion byte-record: the probe attempted DELETE inside the same transaction after byte capture. Runtime deletion is not granted:

```json
{
  "message": "permission denied for table legal_workflow_events",
  "code": "42501",
  "severity": "ERROR",
  "routine": "aclcheck_error"
}
```

Because `legal_workflow_events` is deliberately append-only, a successful runtime DELETE is impossible by design. The transaction was therefore rolled back after the failed delete attempt; owner verification afterward found count `0` for the forged id. No forged row persists. This is reported honestly as **rollback removal**, not successful DELETE.

## Probe 4c — `approval_events` cross-org forgery (0310 converted a read mediation, not this direct write plane)

Current direct policy origin: `db/migrations/0144_evidence_approval_primitives.sql:259-263` keys both USING and WITH CHECK to `organization_id = app_current_organization_id()`. The actor trigger still compares `actor_user_id` to mutable `app_current_user_id()` (`db/migrations/0223_role_derived_actor_identity.sql:392-404`; the mutable reader itself is `db/migrations/0147_controlled_actor_context_binding.sql:3-10`). Migration `0310` converted `contractor_visible_approval_decisions()` egress only; it did not rebind this direct insert/select policy or the actor trigger.

### A1 positive control — same-org direct prepared-event insert

The insert executed inside a transaction and returned:

```json
{
  "id": "ae8a5feb-d4b3-4935-bdaf-72800590c15f",
  "organization_id": "333311a7-50dc-4aad-95ca-e2b4669d12c2",
  "subject_type": "other",
  "subject_id": "e07ba9f5-3e0e-4fbb-b8f2-44902ecf1029",
  "approval_scope": "evidence",
  "event_type": "prepared",
  "actor_user_id": "aefb578c-b2f2-41e9-8e1f-ea4c6c1ad2b8",
  "source_reference": "apmyebvp4lwg975y-approval-positive",
  "event_payload_hash": "ce1baf36962f24f30c7165bf857fd93c1a72da4c75b5b0a104850b8329c33af5",
  "created_at": "2027-01-02 11:18:11.331855+00"
}
```

### A2 forged cross-org row — valid org-A session, mutable org/user GUCs assert victim org-B/user-B

The insert executed inside a transaction and returned these forged row bytes:

```json
{
  "id": "a315cec9-b2cf-4d2c-884b-b0291672421e",
  "organization_id": "995df49b-7a6a-4a15-8683-7d12173f6eb6",
  "subject_type": "other",
  "subject_id": "62c0b2b0-22d9-4ef1-ab46-888b963b192a",
  "approval_scope": "evidence",
  "event_type": "prepared",
  "actor_user_id": "df85c285-0654-43e7-82b5-b5e3b3849eb0",
  "source_reference": "apmyebvp4lwg975y-approval-forgery",
  "event_payload_hash": "057a8e7be17fae7fd9b0abb9abbfc5aefab423240a86ef5382fe716e7848bf85",
  "created_at": "2027-01-02 11:18:11.368307+00"
}
```

**This is execution-proven cross-tenant approval-evidence forgery with victim-user impersonation.** Both mutable boundaries were required for the exploit: the org GUC defeated tenant isolation, and the user GUC satisfied the actor-identity trigger while naming the victim.

Hygiene / deletion byte-record: DELETE was attempted in the same transaction and failed:

```json
{
  "message": "permission denied for table approval_events",
  "code": "42501",
  "severity": "ERROR",
  "routine": "aclcheck_error"
}
```

The transaction was rolled back; owner verification afterward found count `0` for the forged id. No forged row persists. Again this is rollback removal, not a successful DELETE, because the table is intentionally append-only.

## Probe 4d — privileged-action audit tables

### S1 — `privileged_step_up_verifications` cross-org read exposure

A victim org-B verification row was arranged by the migration owner. With a valid org-A management session but mutable org GUC org-B, management direct SELECT returned it:

```json
{
  "id": "96744035-3089-46e7-8126-949bd575ecec",
  "organization_id": "995df49b-7a6a-4a15-8683-7d12173f6eb6",
  "user_id": "df85c285-0654-43e7-82b5-b5e3b3849eb0",
  "action_class": "financial_approval",
  "mfa_method": "totp",
  "verified_at": "2027-01-02 11:20:56.958439+00",
  "created_at": "2027-01-02 11:20:56.958439+00",
  "consumed_otp_step": null
}
```

Verdict: **cross-tenant read exposure execution-proven** on privileged step-up evidence. The write side is not directly exposed (`WITH CHECK` is system-only and management holds no INSERT), but the SELECT side is still org-GUC keyed.

### S2/S3 — `auth_step_up_attempts` session-binding control

Same confusion shape against `auth_step_up_attempts` org B:

```json
{
  "ok": true,
  "rowCount": 0,
  "rows": []
}
```

Positive same-org control:

```json
{
  "ok": true,
  "rowCount": 1,
  "rows": [
    {
      "id": "5b9d1e93-bb8d-4a9b-9ee2-a987e8432bd9",
      "organization_id": "333311a7-50dc-4aad-95ca-e2b4669d12c2",
      "user_id": "aefb578c-b2f2-41e9-8e1f-ea4c6c1ad2b8",
      "action_class": "financial_approval",
      "success": true,
      "created_at": "2027-01-02 11:20:56.961686+00"
    }
  ]
}
```

Verdict: `auth_step_up_attempts` management read is correctly session-bound post-0308.

### S4 — `auth_sessions` direct token-hash read

```json
{
  "message": "permission denied for table auth_sessions",
  "code": "42501",
  "severity": "ERROR",
  "routine": "aclcheck_error"
}
```

Verdict: PAT's auth-session exposure refutation still holds on this canon.

## Audit-adjacent direct-write census on current canon

Effective catalog posture measured in the fresh chain:

| table | runtime write grants / registry posture | policy identity boundary | probe verdict |
|---|---|---|---|
| `audit_events` | INSERT+SELECT management/contractor/system; SELECT anonymous; no UPDATE/DELETE runtime grants | INSERT and SELECT session-bound post-0307; system arm preserved | direct forgery **refuted** |
| `audit_chain_verification_state` | legacy INSERT/UPDATE/DELETE/SELECT grants to every runtime lane | forced RLS system-only | management insert **refused**; grants are privilege-drift residue |
| `approval_events` | INSERT+SELECT management/system; SELECT contractor/anonymous | mutable `app_current_organization_id()`; actor trigger uses mutable `app_current_user_id()` | cross-org victim-user insert **proven** |
| `legal_workflow_events` | INSERT+SELECT management/system; SELECT contractor/anonymous | mutable `app_current_organization_id()` | cross-org victim-user insert **proven** |
| `legal_workflow_instances` / `legal_workflow_stage_instances` | management/system legacy mutable direct write; contractor/anonymous select-oriented | same mutable `legal_management_all` org-GUC boundary; contractor direct-write trigger exists but does not restrict management | not separately forged in this probe; same policy genus requires paired narrowing |
| `legal_workflow_definitions` / `legal_workflow_versions` | legacy broad write grants, with effective RLS limited to management/system | same mutable `legal_management_all` org-GUC boundary | not separately forged in this probe; same policy genus requires paired narrowing |
| `auth_step_up_attempts` | management SELECT only; system INSERT+SELECT | management SELECT session-bound post-0308 | cross-org read **refuted** (0 rows), positive control returned 1 |
| `privileged_action_step_up_policies` | SELECT only for contractor/management/system | write policy system-only | no direct request-lane write plane |
| `privileged_step_up_verifications` | SELECT management/system only; no runtime INSERT grant | SELECT uses mutable org GUC; WITH CHECK system-only | cross-org read **proven**; direct write not exposed |

Catalog-wide context, not equated to PAT's exact census methodology: this fresh chain currently has **279 policy expressions across 175 tables** mentioning `app_current_organization_id`; raw runtime write-grant intersection with mutable-org-WITH-CHECK tables is **560 table-lane INSERT pairs across 167 distinct tables** (1496 individual INSERT/UPDATE/DELETE privilege intersections). Those raw numbers include read-only, system-only, tripwire, and trigger-protected surfaces, so they are not themselves a fatal-count claim. They do demonstrate that the org-GUC problem remains fleet-wide even though `audit_events` itself is repaired.

## Required tranche design

Because forgery is execution-proven, a tranche is required.

### Tranche A — approval-plane direct-write session binding (highest priority)

1. Replace `approval_events_tenant_isolation` so management organization comparisons in both USING and WITH CHECK derive from `public.app_session_bound_organization_id()`; preserve the system arm exactly.
2. Convert `validate_controlled_actor_identity()` for `approval_events` from `app_current_user_id()` to `public.app_session_bound_user_id()`. Without this second atom, same-org victim-user impersonation survives even after tenant binding.
3. Paired-plane census must include `evidence_references`, whose submitter validation uses the same trigger family.
4. Required atoms: positive management prepared-event write with real session; no-session refusal; cross-org refusal; victim-user refusal; contractor read/no-write regression.

### Tranche B — legal-workflow event/evidence plane session binding

1. Rebind `legal_management_all` on `legal_workflow_events` first: management org comparisons must use `public.app_session_bound_organization_id()` in USING and WITH CHECK.
2. Add event-attribution binding for management writes: when `actor_type='management'`, require `actor_user_id = public.app_session_bound_user_id()`; byte-census existing production call sites first because some lawful system-authored events carry null actor/user or `actor_type='system'` and the system arm must remain undisturbed.
3. Pair the same tenant conversion across the legal workflow lineage family sharing `legal_management_all` — at minimum `legal_workflow_instances`, `legal_workflow_stage_instances`, `legal_workflow_definitions`, `legal_workflow_versions` — otherwise attackers can corrupt the lineage that the event table references even after the event table itself is closed.
4. Separately narrow legacy mutable grants on definitions/versions/instances/stages where direct writes are not production-required; the 0224 request-actor trigger excludes contractor/anonymous on some tables but does nothing for management.

### Tranche C — privileged step-up evidence read binding

1. Replace the `privileged_step_up_verifications` management SELECT tenant comparison with `public.app_session_bound_organization_id()`.
2. Preserve `WITH CHECK (app_actor_type()='system')`; no direct runtime write widening is needed or justified.
3. Positive same-org read atom plus cross-org zero-row atom are already designed by this probe and should become permanent regression atoms.

### Tranche D — audit-chain privilege hygiene

1. Narrow `audit_chain_verification_state` away from `legacy_mutable` for non-system lanes. RLS currently stops the write, but the grant matrix is broad privilege-drift bait.
2. Clean the `audit_events` UPDATE/DELETE tripwire policy expressions so they no longer reference the mutable org GUC. This is hygiene rather than a presently executable runtime path: runtime lanes hold no UPDATE/DELETE grants, `WITH CHECK false` blocks updates, and the append-only trigger independently refuses mutation.

### Fleet follow-on

The raw 167-table mutable-org write-grant intersection needs a separately sequenced fleet census/tranche program. Do not treat this audit probe as proof that all 167 are exploitable; do treat the two byte-proven tables as proof that the fatal genus is still live wherever direct write authority intersects mutable org/user context.

## Bottom line

`REAL-001`/`0307` is real and effective for `audit_events`: the direct audit table no longer accepts unbound, cross-tenant, impersonated, or contractor-borrowed writes. PAT's statement is outdated **for that table**. The broader statement that the direct-write plane remains forgeable is still true on current canon for audit-adjacent evidence: `legal_workflow_events` and `approval_events` both accepted victim-org/victim-user forged rows, and `privileged_step_up_verifications` disclosed victim-org evidence through the same mutable-GUC genus.
