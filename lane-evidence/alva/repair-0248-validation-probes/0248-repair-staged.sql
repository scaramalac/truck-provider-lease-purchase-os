-- 0248_posting_batches_source_unique_constraint_name.sql
--
-- Repair the dead constraint binding corroborated by Security/Noe/Angel and
-- catalog-proven by Alva: posting_batches carries an inline four-column unique
-- constraint unique(organization_id, legal_entity_id, source_type,
-- source_reference) (0001_foundation.sql:660) that was never assigned a stable
-- name. PostgreSQL auto-generated
-- posting_batches_organization_id_legal_entity_id_source_type_key — exactly the
-- 63-byte identifier truncation edge. Both escrow idempotency-backstop catches
-- (maintenance disbursement, interest payment) match the intended stable name
-- posting_batches_source_unique, which did not exist, so the catches could
-- never fire: cross-account concurrent reuse of one idempotency key surfaced a
-- raw 23505 instead of the conflict redirect.
--
-- Renaming the backing constraint to the intended stable name makes both
-- catches live with zero behavior change to the constraint itself; the backing
-- unique index is renamed automatically with it. The lookup is
-- definition-driven rather than name-driven so it renames whichever exact
-- four-column unique constraint exists, and fails loudly if none is found.

do $$
declare
  generated_name text;
begin
  select con.conname into generated_name
    from pg_constraint con
   where con.conrelid = 'posting_batches'::regclass
     and con.contype = 'u'
     and pg_get_constraintdef(con.oid) ilike 'unique (organization_id, legal_entity_id, source_type, source_reference)%'
   limit 1;
  if generated_name is null then
    raise exception 'migration 0248 fail-loud: posting_batches four-column source unique constraint not found for rename';
  end if;
  if generated_name is distinct from 'posting_batches_source_unique' then
    execute format('alter table posting_batches rename constraint %I to posting_batches_source_unique', generated_name);
  end if;
end;
$$;
