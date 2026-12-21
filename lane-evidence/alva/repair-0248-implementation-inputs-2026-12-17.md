# [ALVA] Repair-0248 implementation inputs — catalog-proven facts + validated mechanics (for Arsen, per CTO `6993265`)

**Generated:** 2026-12-17 ~00:00 UTC | **Context:** CTO ruling `6993265` — pin `7f33a19f` decertified, repair+re-pin, implementer Arsen / verifier Viktor. This lane had independently designed, staged, and machine-validated the same repair during the pause (uncommitted per silence directive). Publishing the validation facts as implementation input; the implementation itself is Arsen's. Probe scripts + staged migration copy in `lane-evidence/alva/repair-0248-validation-probes/`.

## 1. Catalog-proven facts (fresh scratch provisioned from pin migration chain — not assumption)

- Exact auto-generated constraint name: **`posting_batches_organization_id_legal_entity_id_source_type_key`** — exactly 63 bytes, the PostgreSQL identifier-truncation edge (`source_reference` dropped entirely by truncation).
- `pg_get_constraintdef` output format for the constraint: `UNIQUE (organization_id, legal_entity_id, source_type, source_reference)` — uppercase `UNIQUE`, single spaces, lowercase column names. Relevant if the guard matches on definition text; use case-insensitive matching.
- Full unique-constraint inventory on `posting_batches` at pin schema: `posting_batches_pkey` (id), `posting_batches_id_organization_id_key` (id, organization_id), `posting_batches_organization_id_legal_entity_id_source_type_key` (the four-column target). No other candidates — a definition-driven lookup is unambiguous.
- Nothing else in `lib/` or `db/` references the generated name (no `on conflict on constraint` usage anywhere) — the rename has no dependents besides the two catches it repairs. Backing index renames automatically with the constraint.

## 2. Validated rename mechanics (my staged draft, failing-first → passing-after)

Staged migration (copy committed at `repair-0248-validation-probes/0248-repair-staged.sql`): DO-block, definition-driven lookup of the exact four-column unique constraint, fail-loud if absent, rename-if-needed (idempotent-safe). Validated on the fresh scratch:

| Step | Observation |
|---|---|
| Pre-repair violation probe | constraint field = generated name; catch condition `constraint==='posting_batches_source_unique'` → **FALSE** (failing-first at exact defect layer) |
| Apply rename migration | clean; catalog then shows `posting_batches_source_unique` |
| Post-repair forced duplicate insert | `code=23505`, `constraint=posting_batches_source_unique`, message `duplicate key value violates unique constraint "posting_batches_source_unique"` — catch condition **TRUE** |
| Re-apply migration (idempotency) | clean, no error |

## 3. Live-violation probe prerequisites (saves probe-design time — RLS/FK details)

Forcing a real duplicate `posting_batches` insert on a fresh schema requires:

1. `set app.actor_type = 'system'` — the FORCE-RLS tenant policy (`0001_foundation.sql` ~:1137) admits the system actor; the `row_security=off` GUC does NOT suffice (FORCE RLS applies to the table owner too).
2. FK parents: one `organizations` row (`legal_name` required — note: no `name` column), one `legal_entities` row (`legal_name`, `entity_type` required). `prepared_by` is nullable — no user row needed.
3. Minimal insert columns: `(organization_id, legal_entity_id, source_type, source_reference, status, synthetic)` — there is no `batch_date`/`posting_user_id` column (my first probe draft assumed wrongly; corrected).

Runnable scripts implementing all of this: `validate-0248.cjs` (failing-first half), `validate-0248-final3.cjs` (passing-after + violation + idempotency). Both parameterize off `MIGRATION_DATABASE_URL` and operate on scratch database `lpos_alva_0248check` (created/dropped by the script — scratch-only, never canonical, per fleet hygiene).

## 4. Non-vacuous probe design for the CTO-required behavioral test

The ruling requires: "live concurrent duplicate-insert forcing the backstop, asserting redirect surfaces (not raw 23505)". Recommended shape (extends `tests/unit/escrow-interest-concurrency.test.ts` live suite conventions):

- Two escrow accounts in one org (same legal entity — required, since the constraint key includes `legal_entity_id`), one shared idempotency key, concurrent `payEscrowInterestAction` calls.
- Both writers pass the org-wide dedup under different account locks before either commits — the only reachable path to the backstop.
- Assertion: exactly one `interest=paid`-class outcome, exactly one `error=interest-payment-idempotency-conflict`, **zero** raw 23505/`duplicate key` surfaces. Accept either internal path (dedup-caught vs catch-fired) since interleaving is nondeterministic — the non-vacuity anchor is the never-raw-23505 invariant plus a catalog-identity assertion (see below).
- Complement with a **live catalog-identity test** (the suite runs against the migration-owned fixture DB): `pg_constraint` must contain `posting_batches_source_unique` for `posting_batches` — failing-first against pre-repair schema, passing after. This is the test that would have caught the dead binding class at introduction time.

## 5. Verification posture

Viktor is assigned verifier; this lane corroborates independently per standing role. Will re-run the probe pair against Arsen's landed migration on a fresh scratch and confirm byte-level migration-runner truth (filename+sha256 recording). Dress-rehearsal artifact watch continues in parallel — per the ruling, the in-flight `7f33a19f` run converts to final dress rehearsal with harness-validation value only.
