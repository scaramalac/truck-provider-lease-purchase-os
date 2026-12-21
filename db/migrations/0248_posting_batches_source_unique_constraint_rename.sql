-- Name the posting_batches source idempotency constraint explicitly.
--
-- 0001 declares the ledger idempotency backstop as an inline
--   unique (organization_id, legal_entity_id, source_type, source_reference)
-- so postgres auto-generates the constraint name
-- (posting_batches_organization_id_legal_entity_id_source_type_key, verified
-- against pg_constraint on a fresh-provisioned database). The escrow interest
-- and disbursement actions map the violation to the governed
-- idempotency-conflict redirect by matching pg_error.constraint against the
-- literal 'posting_batches_source_unique' — a catch that can never fire while
-- the constraint carries the generated name (viktor FAIL-LIVE evidence
-- 3614d83; CTO ruling lane-evidence/cto/pin-defect-ruling-and-repair-directive-2026-12-16.md).
--
-- This migration renames the real constraint to the name the catch expects.
-- It is additive-only: no constraint is dropped or recreated, no data is
-- touched, and the rename is guarded — already-correct databases pass through,
-- and a database carrying neither name fails loud rather than drifting silently.

do $$
begin
  if exists (
    select 1
      from pg_constraint c
      join pg_class t on t.oid = c.conrelid
      join pg_namespace n on n.oid = t.relnamespace
     where c.conname = 'posting_batches_source_unique'
       and t.relname = 'posting_batches'
       and n.nspname = 'public'
       and c.contype = 'u'
  ) then
    -- Already correctly named (idempotent pass-through).
    null;
  elsif exists (
    select 1
      from pg_constraint c
      join pg_class t on t.oid = c.conrelid
      join pg_namespace n on n.oid = t.relnamespace
     where c.conname = 'posting_batches_organization_id_legal_entity_id_source_type_key'
       and t.relname = 'posting_batches'
       and n.nspname = 'public'
       and c.contype = 'u'
  ) then
    alter table posting_batches
      rename constraint posting_batches_organization_id_legal_entity_id_source_type_key
      to posting_batches_source_unique;
  else
    raise exception 'posting_batches source idempotency unique constraint present under neither the generated nor the governed name — schema drift, refusing to guess';
  end if;
end $$;
