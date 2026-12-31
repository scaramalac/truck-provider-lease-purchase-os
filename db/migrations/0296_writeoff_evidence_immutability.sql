-- 0296 write-off evidence immutability — attestation-laundering closure
--
-- Census finding (PAT delta-715): settlement_negative_balance_write_offs rows in
-- completed status accepted post-hoc UPDATE of amount_cents and write_off_basis
-- (probe-verified UPDATE 42 on 42 completed rows). write_off_basis is the
-- justification-of-record for eliminating a contractor's documented obligation;
-- rewriting it after completion rewrites the attestation itself. amount_cents
-- divergence splits the derivation from the evidence it claims to journal.
-- 0291/0292 were born bare of the mutation-refusal discipline the estate applies
-- to the doctrine-era core (76 tables); 0293 born one migration later carries
-- correct discipline byte-exact — a two-migration adoption lag, repaired here at
-- the DB plane per the adopted enforcement doctrine (narration comes free:
-- enforcement errors convert keyed by construction).
--
-- Lifecycle shape: prepared rows are legitimate drafts — the completion and
-- cancellation ceremonies transition them exactly once (both guarded by
-- status='prepared' predicates in the application plane). Terminal states are
-- immutable: a completed write-off is the terminal documented act with a posted
-- journal; a cancelled write-off is the operator's documented reversal of intent.
-- Neither may be rewritten or deleted — correction of a completed write-off is a
-- new documented act, never an edit of the record.
--
-- negative_balances rows are birth-record facts (original_amount, origin
-- statement, species) minted at settlement posting; the outstanding derivation
-- reads recovery/write-off lines, never the balance row. No legitimate update or
-- delete path exists anywhere in the application plane — full immutability is
-- the correct posture.

create or replace function refuse_terminal_write_off_mutation()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if old.status = 'completed' then
    raise exception 'completed write-off rows are immutable: the completed write-off is the terminal documented act eliminating the obligation, with its closure journal posted; amount and basis are the attestation of record and cannot be rewritten or the row deleted — correction is a new documented act (%)', TG_OP;
  end if;
  if old.status = 'cancelled' then
    raise exception 'cancelled write-off rows are immutable: the cancellation is the documented reversal of intent and is itself evidence; the row cannot be rewritten or deleted (%)', TG_OP;
  end if;
  if TG_OP = 'DELETE' then
    raise exception 'write-off rows cannot be deleted: even a prepared draft is audit evidence of intent once recorded';
  end if;
  return new;
end;
$$;

create trigger settlement_negative_balance_write_offs_terminal_immutable
before update or delete on settlement_negative_balance_write_offs
for each row execute function refuse_terminal_write_off_mutation();

create trigger settlement_negative_balances_immutable
before update or delete on settlement_negative_balances
for each row execute function prevent_update_delete();

-- Grant-plane discipline per the 0293 reference shape: runtime lanes carry no
-- direct mutation grants on either table beyond what the definer-write paths use.
-- The application plane writes through security-definer-adjacent lanes already
-- grant-scoped in 0291/0292; nothing here widens any runtime lane.
