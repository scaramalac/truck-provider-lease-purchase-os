# Transition Guard Design — closing application-plane-only transition validation at the DB plane

Status: architectural design, no implementation. Authored for the transition-guard-design lane.
Input census: `lane-evidence/cto/transition-guard-census-2027-01-01.md` — **honest registration:**
that artifact was not present in this lane's tree at authorship time (parallel-fleet timing);
the census figures used throughout (89 status-carrying tables, 64 enum-CHECK-only) are the
task-transmitted census summary and must be re-verified against the landed artifact before
Phase 0 execution. Schema facts below were independently verified against the migration chain
(`db/migrations/0001`–`0306`).

## 1. The genus

`status text not null check (status in (...))` constrains **values**, not **transitions**.
Of 89 status-carrying tables, 64 carry enum-CHECK only: any lane holding UPDATE privilege can
move a row from any status to any other status in one statement at injection depth. The
application plane enforces lifecycles in server actions, but server actions are not the only
write path the threat model covers — the wave-2 doctrine treats lane-direct injection as in
scope, and every application-plane-only invariant is one SQL session away from inversion:

- a settlement statement jumping `void → paid` without the reversal chain;
- an executed legal document moving `executed → draft` (evidence destruction);
- an escrow account reopening after closure with interest postings intact;
- a contractor lifecycle regressing `terminated → active` without re-onboarding artifacts.

Enum-CHECK is a domain constraint. Lifecycle is a **transition system**, and PostgreSQL has
exactly one mechanism that executes on every write path regardless of lane, client, or
mediation depth: the trigger.

## 2. Governing precedent: genus 0304 shapes the mechanism

Migration `0304_statutory_disclosure_visibility_narrowing.sql` canonized the binding genus:
**actor-discriminating invoker enforcement is not definer-convertible.** Measured there on
`validate_ancillary_election_consent`: post-`0223_role_derived_actor_identity`,
`app_actor_type()` derives actor class from `current_user`/`session_user` role mapping
(`runtime_actor_role_policy`), degrading to `anonymous` when `current_user` diverges from
`session_user` outside the migration lane. SECURITY DEFINER conversion erases exactly the
actor identity the enforcement discriminates on — the conversion inverts the enforcement it
was meant to preserve.

Transition guards are actor-discriminating by requirement (b) — lifecycle rules discriminate
lanes. Therefore:

**D0 (binding): every transition-guard trigger function is SECURITY INVOKER. No exceptions,
no conversion candidates, ever.** This is not a posture preference; it is a structural
necessity of the genus. Any future proposal to convert a guard to definer for grant-narrowing
convenience is disposed by 0304 without re-measurement.

### 2.1 Consequences of invoker-necessity

1. **The registry must be lane-readable.** An invoker trigger reads the transition registry
   in the writing lane's privilege context. The registry is non-sensitive declarative
   configuration (it names statuses, not rows) — `read_only` posture for contractor,
   management, and system lanes; `no_access` for anonymous is acceptable *only if* the
   anonymous lane can never legitimately write any guarded table. Where anonymous writes
   exist (application intake, public signing ceremonies), the registry must be readable
   there too, or the guard fails closed on a legitimate write — the exact continuity
   regression species 0304 repaired. Default posture: `read_only` for all four runtime
   lanes. The registry contents are not a secret; the enforcement is the invariant.
2. **EXECUTE on guard functions** must be granted to every runtime lane (mirror of the
   runtime_security_definer_function_policy governance shape, but for invoker enforcement —
   a registry row in the same policy apparatus recording the invoker-necessity rationale
   so future grant-narrowing sweeps do not misclassify these as conversion candidates).
3. **Lanes cannot bypass the guard at injection depth.** Runtime lanes hold DML only; DDL
   (drop trigger, replace function, mutate registry) is migration-lane exclusive. The
   residual plane is the migration lane and table owner — honest registration, identical
   to every trigger enforcement in the estate.

### 2.2 The definer-mediation nuance (must shape edge design)

When a governed security-definer ceremony performs the UPDATE (the dominant production write
path for financial/legal tables), the guard trigger fires with `current_user` = function
owner (migration/system lane), and `app_actor_type()` resolves to the **system** class —
not the lane whose user initiated the ceremony. This is correct, not a defect: the definer
ceremony is itself governed enforcement, and its writes are *system-mediated* by doctrine.
Therefore the registry distinguishes two write-path classes:

- **lane-direct writes** — discriminated by the true lane actor class (contractor,
  management, anonymous); this is where actor-aware edges bite and where invoker-necessity
  lives;
- **system-mediated writes** — edges keyed to actor class `system` cover every definer
  ceremony path; the ceremony's own application-plane validation remains, and the DB plane
  additionally constrains it to the legal transition system (defense in depth against
  ceremony bugs, not just injection).

Design rule: **every edge a production ceremony requires must exist for actor class
`system`** or the rollout breaks production. Shadow-mode phasing (§5) exists precisely to
measure this before enforcement.

## 3. Mechanism design

### 3.1 Declarative transition-map registry

```
status_transition_registry (
  id                uuid primary key default gen_random_uuid(),
  table_name        text not null,
  column_name       text not null default 'status',
  from_status       text,              -- NULL = row birth (INSERT initial state)
  to_status         text not null,
  actor_class       text not null,     -- 'contractor','management','system','anonymous','any'
  enforcement_mode  text not null default 'shadow'
                    check (enforcement_mode in ('shadow','enforce','disabled')),
  rationale         text not null,     -- lifecycle rule citation; no edge without doctrine
  created_at / updated_at ...,
  unique (table_name, column_name, from_status, to_status, actor_class)
)
```

Semantics:

- **Closed-world enforcement**: in `enforce` mode, a transition is legal iff a matching row
  exists for the writing actor class **or** for actor class `'any'`. Absence is denial —
  the registry is an allowlist, not a blocklist, because lifecycle rule addition must never
  require a migration to *deny* something new.
- `from_status IS NULL` rows are the **initial-state allowlist** for INSERT; birth states
  are transitions from nothing and get the same actor-aware treatment (the 0304-measured
  rule "contractor-directed ancillary elections cannot initially use active status" is
  exactly an actor-aware birth edge — the genus already exists in the estate; this design
  generalizes it).
- `enforcement_mode` is per-edge, but rollout operates per-table: a table flips to enforce
  only when every edge it needs is registered. (Per-table mode lives in a companion
  `status_transition_guard_tables` registry: table, column, mode, guard-attachment
  validation state.)

### 3.2 Generic guard function

One function, `enforce_status_transition()`, attached per (table, column):

```
create trigger <table>__status_transition_guard
  before insert or update of <column> on <table>
  for each row execute function enforce_status_transition();
```

The function (security invoker, `set search_path = pg_catalog, public`):

1. Resolves actor class once per row via `app_actor_type()`.
2. On INSERT: requires a birth edge `(NULL → NEW.<col>, actor|any)`; on UPDATE: fires only
   when `OLD.<col> IS DISTINCT FROM NEW.<col>` (status-preserving updates never consult the
   registry — cost containment, §6).
3. Looks up the edge in `status_transition_registry` keyed by `(TG_TABLE_NAME, column,
   from, to, actor)` with `'any'` fallback.
4. Edge absent → in `enforce` mode, `raise exception` carrying table, column, from, to,
   actor class — error text shaped for the refusal-narration surface so application lanes
   can translate, never swallow. In `shadow` mode: write one row to
   `status_transition_shadow_events` (table, column, row PK, from, to, actor class,
   write-path texture: lane-direct vs system-mediated) and allow.
5. NULL target statuses are treated as first-class statuses (`'∅'` sentinel in the lookup)
   where the schema allows nullable status columns.

Multi-status-column tables (several lifecycle columns on one row) get one trigger per
column; the registry key already carries `column_name`.

### 3.3 What this design deliberately does not do

- **No transition validation inside the enum-CHECK.** CHECK constraints cannot see OLD.
- **No per-table hand-written trigger bodies.** The genus is uniform; hand-written bodies
  diverge, and 69 files already carry trigger logic whose maintenance texture argues for
  one governed generic mechanism.
- **No rewriting of existing lifecycle enforcement** in application lanes. The DB plane is
  additive. Application-plane validation remains the *narrating* plane (user-facing refusal
  copy); the trigger is the *enforcing* plane. Where they disagree, the trigger wins and the
  disagreement is a registered defect.
- **No guarding of derived projection tables** whose writes are exclusively trigger-synced
  (the 0304 disclosure family pattern): those status columns are system-maintained derived
  evidence; their transition legality is inherited from the source table's guard. They are
  registered in the census as `derived-exempt` with the sync chain cited, not silently
  omitted.

## 4. Actor-class-aware edges — worked examples

The discriminative power is the point of requirement (b). Illustrative matrix fragments:

| table | edge | management | contractor | system | rationale |
|---|---|---|---|---|---|
| settlement_statements | `issued → paid` | yes | no | yes | contractor never settles own pay |
| settlement_statements | `paid → void` | no | no | yes | reversal-chain only, ceremony-mediated |
| executed_legal_documents | `executed → anything` | no | no | no | terminal by legal necessity; no edge exists |
| contractors | `active → terminated` | yes | no | yes | lane-discriminating lifecycle authority |
| contractors | `terminated → active` | yes | no | yes | reinstatement is management authority, never contractor self-service |
| contractor_service_elections | birth `active` | yes | **no** | yes | the exact 0304-measured rule, generalized |
| escrow_accounts | `closed → open` | no | no | no | terminal; reopening is a new account, not a transition |
| contractor_disputes | `open → resolved` | yes | no | yes | dispute-review segregation adjudication |
| contractor_applications | `submitted → under_review` | yes | no | yes | anonymous/contractor birth then management triage |

The `system` column is never a superset convenience: each system edge must cite the ceremony
that requires it. An edge with no citing ceremony is a defect candidate, not a convenience.

## 5. Prioritized phasing

Ordering principle: **financial/legal-status tables first** — the strata where an illegal
transition is money movement or evidence destruction, in descending irreversibility.

**Phase 0 — registry + guard mechanism + shadow infrastructure.** Registry tables, generic
function, shadow-event sink, attach-detach migration tooling, migration-internal catalog
validation (every guarded table's trigger actually attached — copy the 0233/0303/0304
precedent of validating inside the migration). No enforcement. Zero production texture change.

**Phase 1 — shadow everywhere, enforce nowhere.** Attach guards in shadow mode to all 89
censused tables in one migration series. Shadow measurement runs one full settlement and
contract lifecycle cycle (two weeks minimum, one full monthly close). Output: the complete
empirical transition inventory per table per actor class — the *measured* production
transition system, which the registry allowlist is then ratified against. This inverts the
naive authoring order: edges are not designed from documentation but measured from production
texture and then adjudicated (edges that appear in shadow but have no doctrinal justification
are defect evidence, not registry entries).

**Phase 2 — enforce financial irreversibility stratum.** `settlement_statements`,
`journal_entries` status adjuncts, `escrow_accounts`, `escrow_transactions`,
`escrow_interest_postings`, `ancillary_service_charge_events` financial status,
`contractor_earnings`-adjacent ledgers. These are the tables where a bad transition is
un-undoable money texture.

**Phase 3 — enforce legal-status stratum.** `executed_legal_documents`, `contract_instances`,
`contract_package_assemblies`, `legal_document_*` family, `electronic_consent_records`,
`embedded_signing_sessions`, statutory disclosure source tables. Terminal-state integrity
(`executed`, `signed`, `consented`) is the enforcement target: edges *out of* terminal
states mostly do not exist at all.

**Phase 4 — enforce lifecycle/identity stratum.** `contractors`, `contractor_users`,
`users`, `equipment_units`, `equipment_assignments`, lease/purchase lifecycle tables,
`contractor_disputes`, compliance records.

**Phase 5 — the residual enum-CHECK-only tail.** Remaining tables in census order. Each
phase is a separate migration series with its own shadow-review gate; no phase starts
without the prior phase's shadow-inventory diff being empty (every enforced edge measured,
no surprise denials in production texture).

Rollback shape per phase: enforcement-mode flip is data-only (`update ... set
enforcement_mode='shadow'`), no detach required — the mechanism's blast-radius control is
the mode column, deliberately cheaper than trigger DDL.

## 6. Honest cost registration per table family

Costs are registered, not minimized. Per family:

1. **Financial/settlement family.** Highest arrangement-breakage cost: the settlement test
   estate seeds statements by direct INSERT at non-initial statuses (bypassing lifecycle).
   Every such fixture is illegal under enforce mode unless (a) seed/arrangement lanes are
   migration-context (they are — arrangements run as the migration/system lane, and system
   birth edges can be broader by adjudicated exception) or (b) fixtures are re-shaped to
   walk the lifecycle. **Decision required:** the recommended posture is narrow birth edges
   even for system in production texture, with a documented arrangement-only broader edge
   set clearly marked `synthetic-arrangement` in rationale — but that bifurcation is itself
   a doctrine decision and is registered as an open adjudication item, not silently chosen.
   Estimated fixture-touch cost: the largest of any family (settlement fixtures are the
   most numerous in the estate).
2. **Legal document family.** Moderate fixture cost, high ceremony-coverage cost: every
   signing/consent ceremony edge must be enumerated (measured in shadow — hence Phase 1's
   full-cycle requirement: signing ceremonies are infrequent). Low ongoing cost: terminal
   states dominate and matrices are small.
3. **Contractor lifecycle family.** High actor-discrimination value, moderate cost: the
   lifecycle is already well-narrated in application lanes, so the matrix is documentable
   a priori and shadow mostly confirms. Residue-species interaction: verify-DB fixture
   re-runs (e.g. insurance-enrollment cancellation restore) must be registry-aware.
4. **Escrow family.** Small matrices, near-zero cost, high value — the two-step redesign
   adjudication already enumerated the legal transition system.
5. **Projections/derived family.** Registration-only (`derived-exempt`), near-zero cost.
6. **The 64 enum-CHECK-only tail.** The honest cost concentration: these tables have *no
   documented lifecycle at all* — that is why they are enum-only. Phase 1 shadow measurement
   is the only honest source of their transition systems. Registry authoring cost is
   proportional to measured edge count, unknown a priori; registered as the dominant
   execution cost of the program.

Estate-wide costs:

- **Performance**: one additional index-covered registry lookup per status-changing row
  write; status-preserving UPDATEs short-circuit on `IS DISTINCT FROM` before any lookup.
  Registry is small (hundreds of rows), hot in cache. Measured cost expectation: noise.
  Shadow-event writes are the real Phase-1 write amplification — sink table must be
  partitionless-plain and periodically harvested, never indexed beyond (table, created_at).
- **Migration volume**: ~89 trigger attachments + registry seed rows across five+ migration
  series; each migration carries internal catalog validation per fleet precedent.
- **Test-estate cost**: every test that UPDATEs status directly at injection depth to
  arrange state (a common arrangement pattern) becomes illegal under enforce. This is the
  program's largest hidden cost and must be censused per-family in Phase 1 shadow data —
  arrangements run as system/migration lane, so the system-edge breadth question (family 1
  above) is the single highest-leverage adjudication in the program.
- **New-table discipline**: the migration validator gains a check — any new table carrying
  a `status` enum-CHECK must either register guard attachment or carry a
  `transition-guard-exempt` registration with rationale. Otherwise the genus regrows behind
  the program.

## 7. Open adjudication items

1. System-lane birth-edge breadth for arrangement texture (§6.1) — bifurcated
   `synthetic-arrangement` edges vs lifecycle-walking fixtures.
2. Whether `'any'` actor-class edges are ever legitimate or always a defect smell
   (recommended: legitimate only for genuinely lane-agnostic transitions, e.g. system-clock
   expirations; each requires rationale).
3. Interaction with row-level terminal-state immutability (`prevent_update_delete` family):
   transition guards govern the status column; full-row immutability remains the stronger
   invariant where attached. No conflict, but the exemption registry must say which
   mechanism governs each table.
4. Census verification: the input census artifact must land and be re-verified before
   Phase 0; the 89/64 figures here are task-transmitted.
