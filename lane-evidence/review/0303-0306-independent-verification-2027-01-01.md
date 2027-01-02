# Independent verification — narrowing series 0303–0306 (reviewer lane, 2027-01-01)

Reviewer-independent byte-verification of migrations 0303 (auth_sessions visibility), 0304 (statutory disclosure visibility + actor-discrimination pin), 0305 (approval-plane oracle execute narrowing), and 0306 (decision-reason egress) at canon tip. Every claim below is anchored to file+line evidence read for this review; inferences are labelled as such. No databases were touched, no servers run, no git operations performed.

---

## VERIFIED — 0303 auth_sessions visibility narrowing

**V1. The registry matrix sets `auth_sessions` to `no_access` for all four runtime lanes (anonymous, contractor, management, system).**
`db/migrations/0303_auth_sessions_visibility_narrowing.sql:74-79` updates `runtime_table_privilege_policy` setting `privilege_mode='no_access'` `where table_name='auth_sessions' and actor_class in ('anonymous','contractor','management','system')`.

**V2. `no_access` alignment grants nothing.** `db/migrations/0225_auth_control_plane_foundation.sql:1399-1402` — the alignment loop grants CRUD for `legacy_mutable`/`mutable`, then `elsif table_policy.privilege_mode='no_access' then continue;` — no grant issued. Combined with the blanket `revoke all on all tables in schema public` at line 1355 and per-column revokes at 1365, `no_access` is genuinely zero-capability. Therefore no runtime lane retains direct SELECT/INSERT/UPDATE/DELETE on `auth_sessions` after 0303. VERIFIED — no lane retains a table write capability the migration denies.

**V3. The MFA enforcement trigger is converted to definer and registered all-false for direct lane execution.**
`0303:41-50` — `enforce_noncontractor_role_mfa()` recreated `security definer`; body updates `users.mfa_required` and `auth_sessions.mfa_verified` keyed by `NEW.user_id`. `0303:64` registers the policy row with all five lane booleans `false`. Since alignment grants execute only where the class boolean is true (`0225:1438-1443`), no lane can invoke this function directly. VERIFIED.

**V4. Application session flows are definer-mediated, not direct-table.** `lib/auth/session.ts:57,76,84,94,124` — every session touch (`auth_resolve_session`, `auth_revoke_session`, `auth_list_session_organizations`, `auth_select_session_organization`, `auth_session_access_context`) goes through governed definer functions. A repo-wide scan of `app/` and `lib/` for direct `insert/update/delete`/`from auth_sessions` DML returned zero hits outside these governed calls. VERIFIED — the direct-table access path is closed at the application layer as well as the grant layer.

**V5. Minor wording imprecision (low severity, not a grant defect).** 0303's narration calls the MFA trigger mutation "never caller-parametric." INFERENCE: the mutation target row is selected by `NEW.user_id` (caller-influenced at trigger depth), though the mutation values themselves are fixed and protective (`mfa_required=true`, `mfa_verified=false`). The security property holds; the wording is imprecise. Not counted as a contradiction.

---

## VERIFIED with one CRITICAL contradiction — 0304 statutory disclosure visibility narrowing

**V6. The projection-table registry matrix matches narration.** `db/migrations/0304_statutory_disclosure_visibility_narrowing.sql:233-252` — `contractor_ancillary_charge_disclosures`, `contractor_maintenance_service_disclosures`, `contractor_rental_equipment_disclosures`, `contractor_ancillary_price_options` set to `read_only` for contractor/management/system and `no_access` for anonymous. VERIFIED at the projection-table plane.

**V7. The five sync trigger functions are converted to `security definer` and registered all-false for direct lane execution** (`0304:75-231`, e.g. the charge-disclosure sync at the row registered line 219: `'public.sync_contractor_ancillary_charge_disclosure()', false, false, false, false, false`). VERIFIED — lanes cannot invoke the sync machinery directly.

**V8. Contractor direct reads of the projections are intentional product behavior**, e.g. `app/portal/page.tsx:92-94` selects from all four disclosure projections. Consistent with `read_only` contractor posture. VERIFIED.

**V9. The actor-discrimination pin for `validate_ancillary_election_consent` is justified.** `db/migrations/0223_role_derived_actor_identity.sql:303` — `if TG_OP='INSERT' and NEW.status='active' and public.app_actor_type()='contractor' then raise exception`. The function's behavior depends on `app_actor_type()`, which is role-derived (`0223:137-143`). Converting such a function to definer would erase actor identity. The pin is correct. VERIFIED.

### CONTRADICTION C1 (CRITICAL) — the source-table write path under rental_equipment_assignments keeps the disclosure-mutation plane open; the migration's "honest residual: none" claim is false

Facts, all byte-verified:

1. `rental_equipment_assignments` carries NO runtime privilege narrowing anywhere in the migration chain. A full-chain scan (`grep rental_equipment_assignments db/migrations/*.sql`) returns hits only in `0053` (table creation + RLS), `0130`/`0131`/`0163` (projection sync), `0304` (this migration), and `0306` (egress lineage). No `runtime_table_privilege_policy` row ever touches it.
2. Therefore it fell into the 0225 inventory default: `db/migrations/0225_auth_control_plane_foundation.sql:192-210` auto-inserts every unregistered ordinary table as `legacy_mutable` for all four actor classes; `legacy_mutable` alignment grants `select, insert, update, delete` (`0225:1399-1400`) to all four lanes including anonymous and contractor.
3. Its RLS policy is the tenant-contractor form: `db/migrations/0053_ancillary_revenue_optional_services.sql:444-446` — `(app_actor_type()='system' or organization_id = app_current_organization_id()) and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())`. Note: `rental_equipment_assignments` was NOT included in the `0056` management-only lockdown (`0056:4` lists only price_versions, financial_events, rental_items, charge_events, insurance_coverage, maintenance_orders).
4. The org/contractor GUCs that policy reads are plain mutable settings: `db/migrations/0001_foundation.sql:11-24` — `app_current_organization_id()`/`app_current_contractor_id()` are `nullif(current_setting('app.organization_id'/'app.contractor_id', true),'')::uuid`, and no later migration redefines them (full-chain scan for `create or replace function app_current_organization_id`/`app_current_contractor_id` returns only 0001).
5. The sync trigger propagates source mutations into the disclosure projection: `db/migrations/0130_contractor_ancillary_disclosure_projections.sql:218-220` — `after insert or update or delete on rental_equipment_assignments ... execute function sync_contractor_rental_equipment_disclosure()`, and 0304 converts that function to definer, so the projection write executes as owner regardless of the lane's projection privileges.
6. No transition/immutability guard exists on the table: the estate's own census (`lane-evidence/cto/transition-guard-census-2027-01-01.md:97`) records `rental_equipment_assignments` as "enum CHECK only; no transition-validity trigger located in the 300-file migration-chain scan."

INFERENCE (attack shape): at SQL-injection depth, the anonymous lane satisfies the RLS policy trivially — `app_actor_type()='anonymous'` makes `app_actor_type()<>'contractor'` true, and `set_config('app.organization_id', <victim>)` satisfies the org predicate. With legacy_mutable CRUD, anonymous can UPDATE `damage_charge_cents`/`deposit_refunded_cents`/`status` on, or DELETE outright, any rental assignment row; the definer sync trigger then rewrites or deletes the statutory disclosure projection as owner. The contractor lane can do the same for its own rows (the RLS `contractor_id = app_current_contractor_id()` check passes). The exact pre-migration attack 0304's own header describes — "anonymous lane could update/delete disclosure evidence with self-asserted organization context" (`0304` header) — survives one trigger-hop of indirection. The migration's "honest residual: none" claim at `0304:44-45` region is therefore FALSE for the rental disclosure family. The charge/maintenance/price families are partially compensated (0056 RLS plus e.g. `0208` fact-immutability triggers on charge events) but the rental family is byte-verifiably bare.

### CONTRADICTION C2 (HIGH) — the narration "governed definers mutate the source tables" is byte-false; management lanes write source tables through direct application SQL

`0304:24-26` narrates: "The write path is definer-owner mediated: governed definers mutate the source tables, the trigger chain syncs the projection as the definer owner — lane grants never mediate projection writes in production." Byte evidence contradicts the source-table half:

- `lib/actions/ancillary.ts:160-165` — direct `insert into ancillary_service_price_versions` + `update ... set status='superseded'` inside `withDbContext({actorType:'management'...})`.
- `lib/actions/ancillary.ts:601` — direct `insert into ancillary_service_charge_events`.
- `lib/actions/ancillary.ts:680-681` — direct update/insert on `rental_equipment_items`; `:707-711` — direct insert into `rental_equipment_assignments` plus status update.
- `lib/actions/ancillary.ts:831-832` — direct update/insert on `maintenance_service_orders`.
- `lib/actions/settlements.ts:347` — direct `update ancillary_service_charge_events set settlement_line_id=...`.

These are lane-privilege-mediated DML statements, not definer calls. The trigger sync does fire as definer owner (that half of the narration is accurate post-0304), so C2 does not itself reopen the projection plane for management — but the narration's "governed definers mutate the source tables" claim is byte-false, and it is the load-bearing premise behind the migration's closure claim. INFERENCE: had the premise been true, C1's indirect path would not exist.

---

## VERIFIED — 0305 approval-plane oracle execute narrowing

**V10. Execute surgery matches narration.** `db/migrations/0305_approval_plane_oracle_execute_narrowing.sql:34-40` — `approval_required_permission(text,text)` revoked from PUBLIC and re-granted to exactly `lpos_runtime_management, lpos_runtime_system`; `validate_approval_event`, `enforce_permission_incompatible_pairings`, `enforce_posting_batch_actor_permissions`, `validate_approval_evidence_relevance` all revoked from PUBLIC with no lane grant. VERIFIED: anonymous/contractor hold zero execute in the family; management/system hold execute only on the pure resolver.

**V11. The resolver is a pure function — no write capability exists in it for anyone.** `approval_required_permission` is an immutable SQL function mapping (scope, event_type) to permission text (`db/migrations/0277_dormant_approval_scope_retirement.sql` region, recreated there); it performs no DML. VERIFIED — no lane gains or retains any write capability through 0305's grant.

**V12. The trigger functions fire through trigger mediation regardless of lane execute** — attachments byte-verified: `validate_approval_event_trigger` (`0144:248`), `validate_approval_evidence_relevance_trigger` (`0158:48`), `enforce_posting_batch_actor_permissions_trigger` (`0023:38-40`), `enforce_permission_incompatible_pairings_trigger` (`0280:58-61`). Enforcement continuity does not depend on lane execute. VERIFIED as design intent; the migration's own validation block (`0305:44-65`) checks the catalog state.

**V13. Production-lane approval recording is management/system-typed.** `lib/evidence/approval-primitives.ts:110` — `actorType: 'system' | 'management'` on `ApprovalEventInput`; insert occurs in `recordApprovalEvent` (lines 134-145). Consistent with the resolver grant matrix. VERIFIED.

---

## VERIFIED with three contradictions — 0306 decision-reason egress

**V14. The registered allowlist shape matches the CTO registration on scope/event-type/null-reason axes.** `db/migrations/0306_decision_reason_egress.sql:48-51`:
- `approval_scope in ('evidence','legal','pricing')` — matches CTO design `lane-evidence/cto/decision-reason-egress-design-2027-01-01.md:31`.
- `event_type in ('approved','rejected','verified','corrected')` — matches CTO `:35` exactly (the compliance registration's `reversed`/`superseded` addition at `lane-evidence/compliance/decision-reason-egress-design-registration-2026-12-31.md:10-11` is NOT implemented; the migration follows the CTO document it cites).
- `decision_reason is not null` — matches CTO `:38`.
- Return shape (lines 26-33) carries no actor columns — matches CTO `:51-54` actor_user_id exclusion.
- No `portal_status`/termination predicate anywhere in the function body — matches CTO `:61-64` post-termination visibility.

VERIFIED on all five axes.

**V15. Execute matrix matches narration.** `0306:82-83` — revoked from PUBLIC, granted to exactly `lpos_runtime_contractor`; `:89` registers the definer policy row `(…, false, false, true, false, false, …)` — contractor-only across the five class booleans. The portal consumes it at `app/portal/agreements/page.tsx:62-64`. VERIFIED.

**V16. Six lineage branches exist for contractor-linked subjects**: evidence_reference (`0306:54-57`), service_election (`:58-61`), charge_event (`:62-65`), insurance_coverage (`:66-69`), maintenance_order (`:70-73`), rental_assignment (`:74-77`), each requiring `app_current_contractor_id()` equality. VERIFIED as byte shape — but see C3/C4.

### CONTRADICTION C3 (CRITICAL) — the egress function does NOT derive identity "exclusively from server-side session context"; it reads raw mutable GUCs, so cross-contractor egress IS possible at injection depth

Facts, byte-verified:

1. `0306:48` — `where ae.organization_id = app_current_organization_id()`; `:52` — `and app_current_contractor_id() is not null`; the six lineage branches compare against `app_current_contractor_id()` (`:56,60,64,68,72,76`).
2. Those functions are plain mutable-GUC readers: `db/migrations/0001_foundation.sql:11-24` — `nullif(current_setting('app.organization_id'/'app.contractor_id', true),'')::uuid`. No later migration redefines them (full-chain scan).
3. The migration's own header claims the opposite: `0306:11-13` — "security-definer function deriving organization and contractor identity exclusively from server-side session context — never from caller-asserted parameters (wave-2B pivot-genus discipline)."
4. The estate already deprecates exactly this reliance: `db/migrations/0224_contractor_signature_write_isolation.sql:9-11` — "Organization, contractor, and user GUCs remain transaction-local consistency and confused-deputy-reduction inputs only. They are not evidentiary human identity…"
5. The correct machinery exists and is unused here: `db/migrations/0298_definer_session_binding.sql:48-68` — `app_session_bound_organization_id()` derives org identity from `auth_sessions` keyed by the session token hash with revocation/expiry/user-status validation; `:77-98` same for user. `0306` never references `app.session_token_hash` or either bound function — the function returns rows even with no session token at all, provided the two mutable GUCs are set.
6. The application does set `app.session_token_hash` transaction-locally (`lib/db.ts:64`) and the portal path is legitimate — but the definer never validates it. The CTO design's load-bearing claim — "No contractor-visible egress of decision reasons for decisions affecting OTHER contractors is possible by construction — the linkage predicate is contractor-scoped at the SQL level" (`lane-evidence/cto/decision-reason-egress-design-2027-01-01.md:86-87`) — is therefore FALSE as implemented.

INFERENCE (attack shape): at SQL-injection depth in the contractor lane, `set_config('app.organization_id', <victim-org>, true)` + `set_config('app.contractor_id', <victim-contractor>, true)` followed by `select * from contractor_visible_approval_decisions()` returns the victim contractor's decision reasons — the exact cross-contractor evidence/legal/pricing egress the design forbids. The wave-2B pivot-genus discipline the migration cites is violated in its own core predicate. Note this is identity-substitution of the same genus 0298 was built to close. The unit test (`tests/unit/decision-reason-egress.test.ts`) exercises only honestly-derived contexts; it never attempts GUC forgery, so the suite passes while the vulnerability stands.

### CONTRADICTION C4 (MEDIUM) — the implemented subject-type lineage does not match the CTO registration it cites

CTO design `:29-30` enumerates the lineage chain as: `evidence_reference.contractor_id`, or `contractor_service_elections` / `ancillary_service_charge_events` / **settlement-statements rows** owned by the contractor. The implementation omits settlement-statement lineage entirely (no branch references `settlement_statements` anywhere in `0306`) and adds three subject families absent from the CTO enumeration — `insurance_coverage` (`:66`), `maintenance_order` (`:70`), `rental_assignment` (`:74`) — which appear only in the broader compliance registration (`lane-evidence/compliance/decision-reason-egress-design-registration-2026-12-31.md:16`). The migration thus implements neither document exactly: it takes the CTO document's terminal-event list but the compliance document's broader subject families, while dropping the CTO document's settlement-statement linkage. INFERENCE: the two registrations conflict and the implementation silently merged them; whichever document is authoritative, the allowlist is not "exactly as registered."

### CONTRADICTION C5 (LOW-MEDIUM) — the 'legal'/'pricing' scope allowlist is dead breadth: the live CHECK constraint permits only 'evidence' and 'financial'

`db/migrations/0277_dormant_approval_scope_retirement.sql:310-312` — `approval_events_approval_scope_check` constrains `approval_scope` to `any(array['evidence','financial'])`. No later migration re-expands it (full-chain scan). Therefore rows with `approval_scope in ('legal','pricing')` cannot exist in any conforming database: the egress allowlist's legal/pricing arms are permanently empty, while the actually-live `financial` scope is excluded from egress. INFERENCE: this is dead breadth carrying audit cost (reviewers must reason about scopes that can never carry rows) and signals the design registration was written against a stale scope enumeration rather than the live constraint. Note also the CTO registration's settlement-statement lineage (C4) would only ever matter for financial-scope events — which the same registration excludes — so the registration is internally inconsistent independent of the implementation.

---

## Cross-cutting verification notes

- **0303 matrix**: coherent, no contradictions found. All four lanes no_access; alignment semantics enforce it; application layer uses governed definers exclusively.
- **0305 matrix**: coherent, no contradictions found. Resolver execute is exactly management+system; trigger family is zero-execute; the resolver is pure.
- **0304 matrix**: the projection-table rows are coherent in isolation, but closure is ineffective because the write path runs through unnarrowed source tables (C1) and the migration's central narration premise is byte-false (C2).
- **0306 matrix**: execute/revoke shape coherent, but the security-definer core violates the wave-2B pivot-genus discipline it invokes (C3) — the most severe finding in this series since it ships a NEW contractor-reachable definer on a mutable-GUC foundation.

## Severity-ordered findings

1. **C3 (critical)** — 0306 egress identity is mutable-GUC-derived; cross-contractor decision-reason egress possible at injection depth despite "by construction" impossibility claim.
2. **C1 (critical)** — 0304 rental-assignment source table remains legacy_mutable×4 with no transition guard; definer sync propagates anonymous/contractor source mutations into statutory disclosure projections; "honest residual: none" is false.
3. **C2 (high)** — 0304's "governed definers mutate the source tables" premise is byte-false across five management action modules.
4. **C4 (medium)** — 0306 subject-type lineage matches neither registration exactly; settlement-statement lineage dropped, three unregistered families added.
5. **C5 (low-medium)** — 0306 legal/pricing scope arms are dead against the live 0277 CHECK constraint; design registration internally inconsistent.

Counts: 5 contradictions (C1-C5), 16 verified atoms (V1-V16).
