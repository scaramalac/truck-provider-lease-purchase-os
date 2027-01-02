# Contradiction triage — wave-2B conversion verification reviews — 2027-01-01

Lane: `conversion-contradiction-triage`. Scope: byte-only adjudication of the contradictions registered in the independent verification reviews for migrations 0298, 0299, 0300, 0301, and 0303-0306, plus the Gate-C registry anchor audit. No database, server, migration, git, or DB-backed test operation was run. Files byte-read in the current tree are cited by path+line. This artifact adjudicates; it does not implement the migration repairs.

## Verdict legend

- **REAL defect** — a security/correctness defect in the merged migration composition; exact repair specification below.
- **Narration erratum** — a documentation/evidence wording defect only; no migration-code repair follows from the contradiction itself.
- **Reviewer misreading** — the reviewer's contradiction is not byte-supported.

No pure reviewer misreading was found among the thirteen contradictions. Several narration errata sit on top of real underlying defects; those are cross-referenced rather than double-counted as separate code repairs.

## Per-item verdict table

| item | contradiction | verdict | byte-verified adjudication |
|---|---|---|---|
| 0298-C1 | “strict byte-identical conversion” thesis is contradicted because the two converted bodies differ in validation/actor-binding inserts | **Narration erratum** | Correct as a documentation correction. The migration itself claims byte-identical **arithmetic/lineage texture**, not strict whole-body identity. The added session-binding validations are the intended conversion. No code defect. Correct wording: “financial arithmetic, update shape, and success row texture are unchanged apart from the session-binding guard prologue and session-derived actor substitution.” |
| 0298-C2 | “anonymous refuses by construction” is imprecise because anonymous execute is also absent | **Narration erratum** | Correct boundary precision. `0298` does rely on the null-session fail-closed path (`db/migrations/0298_definer_session_binding.sql:24-28,48-70,77-100`), while execute deprivation is a separate independent barrier. Defense-in-depth remains correct; “solely by construction” would overstate one layer. No code defect. |
| 0299-C1 | `audit_events` is not write-dark; direct lane insert remains open and mutable-GUC scoped | **REAL defect — REAL-001** | Byte-supported. `audit_events` insert RLS uses `app_current_organization_id()`/`app_current_contractor_id()` (`db/migrations/0036_contractor_audit_insert.sql:7-18`), and those are mutable GUC readers (`db/migrations/0001_foundation.sql:11-25`). Append-only alignment grants SELECT+INSERT (`db/migrations/0225_auth_control_plane_foundation.sql:1399-1409`). Direct application writes exist (`lib/audit.ts:116-121`). The defect is broader than the review's write-only phrasing: the management SELECT policy at `db/migrations/0036_contractor_audit_insert.sql:4-6` is also keyed to the mutable organization GUC. |
| 0300-C1 | direct management SELECT on `auth_step_up_attempts` remains mutable-GUC tenant scoped | **REAL defect — REAL-002** | Byte-supported. The registry grants management `read_only` (`db/migrations/0293_step_up_attempt_audit_visibility.sql:53-58`) and the SELECT policy compares organization to `app_current_organization_id()` (`0293:63-65`), a mutable GUC. At injection depth a management-lane caller can assert a victim organization and read victim attempt telemetry. |
| 0300-C2 | the verdict ceremony still trusts caller-supplied OTP step authority | **REAL defect — REAL-003** | Byte-supported within the estate's injection-depth doctrine. `record_privileged_step_up_ceremony` accepts `p_app_verified_otp_step` and consumes it monotonically (`db/migrations/0286_step_up_ceremony_predicate_composition.sql:24,51,87-98`; same texture carried at `0287:92-101`). The application honestly discloses that TOTP cryptography is application-side while the database consumes the passed step (`lib/actions/step-up.ts` comments immediately before the ceremony call). This is not introduced by 0300, but remains a live authority-bearing caller parameter. |
| 0300-C3 | lane evidence cited direct INSERT grants still open at canon even though 0293/0294/0300 have no direct insert path | **Narration erratum** | Correct as stale-canon correction. There is no INSERT RLS policy on `auth_step_up_attempts`; the only policy is `for select` (`0293:63-65`). Thus grants alone do not create a direct insert path. The real defect is the SELECT policy in 0300-C1, not direct insertion. |
| 0301-C1 | “write-dark audit_events” is contradicted by the privilege registry bytes | **REAL defect — REAL-001** | Same root defect as 0299-C1, independently registered. The review's registry analysis is byte-supported: `audit_events` is append-only rather than write-dark, and 0224 explicitly treats it as a legitimate direct contractor insert path. |
| 0301-C2 | “cardinality-pollute” misattributes pollution to the count oracle and overstates closure | **Narration erratum over REAL-001** | Correct wording correction. Both original and converted count functions are read-only cardinality queries (`db/migrations/0301_controlled_export_count_session_binding.sql:51-58`). Pollution occurs one plane lower through direct `audit_events` insertion. The underlying write-plane defect is real and repaired by REAL-001; the oracle attribution itself requires only documentation correction. |
| 0304-C1 | rental-assignment source writes keep disclosure mutation open; “honest residual: none” is false | **REAL defect — REAL-004** | Byte-supported, and if anything understated. No registry row names `rental_equipment_assignments`; unregistered ordinary tables receive `legacy_mutable` for all lanes (`db/migrations/0225_auth_control_plane_foundation.sql:192-210`) and that mode grants full CRUD (`0225:1399-1400`). Its RLS uses mutable org/contractor GUCs (`db/migrations/0053_ancillary_revenue_optional_services.sql:444-446`). The source trigger syncs the projection (`db/migrations/0130_contractor_ancillary_disclosure_projections.sql:218-220`) and 0304 makes that sync definer. The neighboring 0056 “management_only” policies also admit anonymous because they test only `app_actor_type() <> 'contractor'`; so the unnamed-source-table genus is broader than rental assignments alone. |
| 0304-C2 | “governed definers mutate the source tables” is byte-false | **Narration erratum** | Correct. Production management code writes source tables directly (`lib/actions/ancillary.ts:160-165,601,680-681,707-711,731,831-832`; `lib/actions/settlements.ts:347`). The projection-write half is true after the definer conversion, but the source-write premise is false. Correct wording: “projection writes are trigger-mediated as definer owner; source-table writes remain lane-direct legacy application SQL and are separately governed by table privilege/RLS.” |
| 0306-C3 | decision-reason egress does not derive identity exclusively from server-side session context | **REAL defect — REAL-005** | Byte-supported and critical. The function reads `app_current_organization_id()` and `app_current_contractor_id()` throughout (`db/migrations/0306_decision_reason_egress.sql:48,52,56-77`), both mutable GUC readers (`0001:11-25`), while its header claims exclusive server-side session derivation (`0306:11-14`). It never references `app.session_token_hash` or either session-bound helper. Cross-contractor egress is therefore available at injection depth. |
| 0306-C4 | implemented subject lineage matches neither cited registration exactly | **Narration/design-registration erratum** | Correct as a documentation-governance inconsistency, not a live security defect. The implementation omits settlement-statement lineage and adds insurance/maintenance/rental branches. But settlement decisions would be financial-scope events, which the implemented egress deliberately excludes, and the live scope CHECK no longer admits legal/pricing. The registrations conflict internally; the correct repair is an authoritative re-registration of the intended subject×scope matrix before any code expansion. |
| 0306-C5 | legal/pricing allowlist arms are dead breadth because the live CHECK admits only evidence/financial | **Narration/design-registration erratum** | Byte-supported. `approval_events_approval_scope_check` is `evidence`/`financial` only (`db/migrations/0277_dormant_approval_scope_retirement.sql:310-312`). The legal/pricing arms can never match rows. This is dead breadth and stale taxonomy, not a present cross-tenant or missing-egress defect. Do not silently re-expand scopes; first re-adjudicate whether the 0277 retirement or the CTO visibility registration is authoritative. |

## Exact repair specifications for real defects

These are repair atoms for the implementation fleet. None is applied by this lane.

### REAL-001 — rebind the direct `audit_events` plane to session truth

**Defect.** Direct management/contractor insertion can forge organization, victim actor attribution, and contractor linkage because insert RLS reads mutable GUCs; direct management selection can cross tenants for the same reason. 0299 repaired only the governed `audit_insert_scoped` function, not the direct table plane.

**Minimum exact repair.**

1. Add `public.app_session_bound_contractor_id()` as a stable security-definer helper with `set search_path = pg_catalog, public`. It must:
   - resolve `v_user_id := public.app_session_bound_user_id()` and `v_organization_id := public.app_session_bound_organization_id()`;
   - return the `contractor_users.contractor_id` row matching that user and organization;
   - return null when either binding is absent;
   - use the contractor mapping as identity evidence without a lifecycle filter; lifecycle authorization remains a separate write-authorization concern.
2. Replace both RLS policies on `audit_events`:
   ```sql
   drop policy if exists audit_events_select_internal on audit_events;
   create policy audit_events_select_internal on audit_events
     for select
     using (
       app_actor_type() = 'system'
       or (
         app_actor_type() = 'management'
         and organization_id = public.app_session_bound_organization_id()
       )
     );

   drop policy if exists audit_events_insert_scoped on audit_events;
   create policy audit_events_insert_scoped on audit_events
     for insert
     with check (
       app_actor_type() = 'system'
       or (
         organization_id = public.app_session_bound_organization_id()
         and actor_user_id = public.app_session_bound_user_id()
         and actor_type = app_actor_type()
         and (
           app_actor_type() = 'management'
           or (
             app_actor_type() = 'contractor'
             and contractor_id is not null
             and contractor_id = public.app_session_bound_contractor_id()
           )
         )
       )
     );
   ```
   The system arm must remain first/unchanged because forced RLS also applies inside security-definer governed insertion; the definer validates the request lane before inserting.
3. Retain the existing mutable-GUC consistency checks inside `audit_insert_scoped` only as application bug detectors; they are no longer the security boundary.
4. Regression atoms required: direct management insert/select with no session refuses/returns zero; direct management insert naming another user or foreign org refuses; direct contractor insert naming another contractor/user refuses; genuine request-context insert/select passes because `withDbContext` propagates `app.session_token_hash` (`lib/db.ts:56-64`); governed `audit_insert_scoped` genuine path still passes under forced RLS.

**Bounded residual.** A caller can still append self-attested noise as itself where direct insert remains product-legitimate, but cannot cross tenant, impersonate another user, or borrow another contractor identity. A later writer refactor may remove direct insert entirely, but that is not required to close the cross-tenant/victim-forgery genus.

### REAL-002 — rebind `auth_step_up_attempts` defender reads to the session-bound organization

**Defect.** The management SELECT policy is tenant-scoped by a mutable GUC.

**Minimum exact repair.**
```sql
drop policy if exists auth_step_up_attempts_management_org_read on auth_step_up_attempts;
create policy auth_step_up_attempts_management_org_read on auth_step_up_attempts
  for select
  using (
    public.app_actor_type() = 'management'
    and organization_id = public.app_session_bound_organization_id()
  );
```
Regression atoms: zero-context management SELECT returns zero rows even with forged `app.organization_id`; foreign-tenant forged-context SELECT returns zero; genuine management session-scoped SELECT still reads own-tenant rows; definer write/count paths in 0300 remain green. If product adjudication decides defenders do not need direct row reads, the stricter alternative is to flip the management registry row to `no_access` and introduce a count/summary-only governed defender oracle; the policy rebind above is the minimum behavior-preserving repair.

### REAL-003 — remove caller-parametric OTP-step authority from the verdict ceremony

**Defect.** `p_app_verified_otp_step` is authority-bearing input: at injection depth the caller can supply an arbitrarily large monotonic step. The current arrangement is an honestly disclosed trust boundary, but it violates the estate's definer-input doctrine. Simply moving execution to the request-serving system lane is **not** an acceptable repair because `DATABASE_URL_SYSTEM` in request serving is a controlled-credential boundary violation.

**Correct exact repair shape.**

1. Make the database ceremony verify TOTP rather than consume an application-asserted step. Add database-resident TOTP verification over the normal 30-second period and ±1 window using pgcrypto HMAC/SHA-1 primitives, including base32 decoding and dynamic truncation.
2. Change the ceremony contract so it accepts the presented TOTP code and a plaintext secret only transiently for verification, never a caller-chosen step. The function must bind the supplied secret to the enrollment through a database-stored secret verifier (for example SHA-256 of the canonical base32 secret) before accepting the code, compute the matching time step itself, and atomically advance `last_otp_step` only to that database-computed step.
3. Extend enrollment replacement/creation so the app writes the secret verifier whenever it rotates or creates an enrollment. Because existing rows cannot be backfilled without trusting attacker-chosen replacement secrets, legacy enrollments without verifiers must be rotated/re-enrolled before step-up use; do not provide a null-verifier self-binding path.
4. Refactor `lib/actions/step-up.ts` to stop calling `verifyTotpStep` as the authoritative verifier and stop passing `Number(step)` to the ceremony. The application may decrypt the stored secret for transmission to the verifying ceremony, but the database performs code/step validation and monotonic consumption.
5. Registry/execute shape may remain management-only after this repair because caller input no longer carries independent authority.
6. Regression atoms: valid current TOTP passes; replayed same-step TOTP refuses; stale/outside-window TOTP refuses; attacker-chosen secret+code cannot bind to another enrollment; a large numeric step parameter no longer exists or carries no authority; throttled refusal still never consumes a step.

This is an architectural repair atom, not a small validation patch.

### REAL-004 — close the statutory-disclosure source-table mutation plane

**Defect.** Disclosure projections are narrowed, but their source tables remain lane-direct mutable; the definer sync trigger then propagates attacker source mutations into statutory projections as owner. `rental_equipment_assignments` is byte-verifiably bare, and the 0056 policy shape does not exclude anonymous actors from neighboring source tables.

**Minimum exact repair.**

1. Register explicit `runtime_table_privilege_policy` rows for every source table feeding the four statutory projections, not only `rental_equipment_assignments`:
   - `rental_equipment_assignments`
   - `rental_equipment_items`
   - `ancillary_service_price_versions`
   - `ancillary_service_charge_events`
   - `maintenance_service_orders`
   - `ancillary_insurance_coverage_details` where it feeds contractor-visible lineage
2. Lane posture absent a byte-proven legitimate direct writer:
   - anonymous: `no_access`
   - contractor: `no_access` for write-capable mutation; use `read_only` only where a current portal byte citation proves direct read necessity
   - management: `mutable_no_delete` where the current application direct writes are still required; no lane needs DELETE on the byte evidence scanned
   - system: `mutable_no_delete` or narrower according to controlled-job necessity
3. Realign all runtime roles in the same migration.
4. Replace source-table RLS organization checks with session-bound organization checks for non-system direct lanes. Preserve the system arm for controlled machinery and definer execution. For example:
   ```sql
   app_actor_type() = 'system'
   or (
     app_actor_type() = 'management'
     and organization_id = public.app_session_bound_organization_id()
   )
   ```
   Do not use a predicate in which anonymous satisfies `app_actor_type() <> 'contractor'`; enumerate permitted classes positively.
5. Add transition/immutability guards where status or financial disclosure fields have lawful transition shape; at minimum forbid DELETE at the grant plane as above and preserve append-only evidence semantics for charge/financial source rows.
6. Regression atoms: anonymous forged-org UPDATE/DELETE on each source table denies; contractor direct mutation denies even with forged contractor/org GUCs; genuine management assign/return maintenance flows at `lib/actions/ancillary.ts` remain green under a genuine session; projection sync still fires as definer owner; foreign-tenant forged-context management write denies.

If product chooses the stronger end-state, refactor management source writes behind governed definers and then flip management write modes to read-only/no_access; the registry+session-bound RLS repair above is the minimum compatible with current production bytes.

### REAL-005 — bind decision-reason egress identity to server-side session truth

**Defect.** `contractor_visible_approval_decisions()` is a new contractor-reachable definer whose core predicates read mutable organization/contractor GUCs.

**Minimum exact repair.**

1. Convert the SQL body to derive both bindings once from session truth. Because this is a SQL-language function, use lateral/bind expressions or convert to plpgsql; do not introduce caller parameters.
2. Require a non-null session-bound user, organization, and contractor mapping. Use the `app_session_bound_contractor_id()` helper specified in REAL-001 (or an equivalent helper created in the same migration).
3. Replace every `app_current_organization_id()` occurrence with the bound organization and every `app_current_contractor_id()` occurrence with the bound contractor. The resulting predicate shape is:
   ```sql
   with bound as (
     select public.app_session_bound_organization_id() as organization_id,
            public.app_session_bound_user_id() as user_id,
            public.app_session_bound_contractor_id() as contractor_id
   )
   select ...
     from approval_events ae
     cross join bound
    where bound.organization_id is not null
      and bound.user_id is not null
      and bound.contractor_id is not null
      and ae.organization_id = bound.organization_id
      ...
      and er.contractor_id = bound.contractor_id
   ```
   The exact SQL shape may be plpgsql, but all six lineage branches must compare to the bound contractor, never the mutable GUC.
4. Retain a transaction-GUC consistency assertion only if desired as belt-and-suspenders bug detection; it must not be the security boundary and must not be required when absent.
5. Update the structural test pin that currently expects `app_current_contractor_id()` (`tests/unit/decision-reason-egress.test.ts`) and add negative execution atoms: no token returns zero; bogus token returns zero; valid token plus forged `app.organization_id`/`app.contractor_id` still returns only the session contractor's rows; victim-contractor forged GUC returns zero victim rows; genuine portal path remains green.

## Documentation corrections required

1. 0298 evidence must distinguish strict whole-body byte identity from arithmetic/lineage texture preservation.
2. 0298/0300 residual language must describe anonymous execute deprivation and null-session fail-closure as independent layers.
3. 0300 evidence must cite the live canon: no direct INSERT path exists for `auth_step_up_attempts`; the open plane is mutable-GUC direct SELECT.
4. 0301 evidence must attribute cardinality pollution to direct `audit_events` writes, not to the read-only count oracle.
5. 0304 narration must say source tables are lane-direct application writes; only projection writes are definer-trigger mediated.
6. 0306 design registrations must be reconciled before further code changes: authoritative subject families, whether settlement-statement lineage exists, whether financial scope is visible, and whether the retired legal/pricing scopes are intentionally dead or must be revived.

## Gate-C registry anchor adjudication and repair

The audit's full-population result is materially larger than the task premise of “1 drifted anchor”: it reports **175 deterministic drifted required anchors plus 33 ambiguous drifted anchors** out of 543 required entries, with zero SQL textures absent. It also verifies that the current Gate-C matcher does not use line numbers, so the gate remains green despite factual line drift. Mass re-anchoring is therefore a separate fleet adjudication, not something this lane can silently infer for 208 entries.

For the single direct repair in this lane I selected a deterministic, unambiguous, byte-verifiable anchor rather than any ambiguous sibling:

- `scan-480` — `tests/unit/esign-withdrawal-ceremony.test.ts`, SQL hash `01710593c2ff1e274caf1742c496a104e709f7415b8cd9f894041812e8210345`.
- Registry line changed from `21` to `27` in `scripts/gate-c-evidence-registry.ts`.
- Byte verification: line 21 is inside the contractor-context object; line 27 is exactly `const user = await db.query<{ id: string }>(` and line 28 is the pinned `insert into users(email,full_name,status)...` texture. This matches the audit's Appendix A `21 -> 27` verdict.

No other registry anchor was edited. The remaining 174 deterministic and 33 ambiguous drifted anchors reported by the audit remain outstanding and require a separately scoped mass-reanchor/adjudication lane; repairing only one was intentional under this lane's constraint.

## Bottom line

Five real merged-composition defects require implementation atoms: audit table-plane session rebinding, step-up attempt SELECT rebinding, OTP verification authority removal, disclosure source-table closure, and decision-reason egress session binding. Seven contradictions are documentation/design-registration corrections only (one of the six real-defect verdicts is the same audit-plane root independently registered in both 0299 and 0301, yielding five distinct implementation repair atoms). No independent-review contradiction was found to be a pure reviewer misreading.
